import { isDeepStrictEqual } from "node:util";
import { Client } from "pg";
import { z } from "zod";
import {
  ClstrError,
  discoverByCategory,
  getCluster,
  getTimeline,
} from "../clstr/client.js";
import { category, type Category } from "../clstr/schemas.js";
import { Category as DbCategory } from "../generated/prisma/enums.js";
import { databaseUrl } from "../lib/database-url.js";
import { prisma } from "../lib/prisma.js";

const pair = z.tuple([category, category]).refine(([a, b]) => a !== b);
const maxRequests = 22; // Two discoveries, four timelines, sixteen details.
type Cluster = Awaited<ReturnType<typeof getCluster>>;
type Event = Awaited<ReturnType<typeof getTimeline>>["timeline"][number];

async function saveCluster(cluster: Cluster, event: Event) {
  const category = Object.values(DbCategory).find(
    (c) => c.toLowerCase() === cluster.category,
  );
  if (!category) throw new Error("Unsupported category");

  const where = { clstrId: cluster.id };
  const existing = await prisma.article.findUnique({
    where,
    include: {
      sources: {
        select: { url: true, sourceHost: true, title: true, publishedAt: true },
      },
    },
  });

  // prevent overwriting  outdated data from newer data
  const timestamp =
    cluster.updated_at ?? (cluster.id === event.id ? event.updated_at : null);
  if (existing && timestamp && new Date(timestamp) < existing.sourceUpdatedAt)
    return "skipped";

  // prep data
  const publishedAt = new Date(cluster.published_at);
  const data = {
    slug: cluster.slug,
    title: cluster.title,
    summary: cluster.summary,
    summaryFull: cluster.summary_full,
    keywords: cluster.keywords,
    category,
    countries: cluster.countries,
    significanceScore: cluster.significance_score,
    publishedAt,
    // A local fetch time could mask a later provider correction.
    sourceUpdatedAt: timestamp
      ? new Date(timestamp)
      : (existing?.sourceUpdatedAt ?? publishedAt),
  };
  // publisher sources prep
  const sources = new Map(
    cluster.articles.map((a) => [
      a.url,
      {
        url: a.url,
        sourceHost: a.source_host,
        title: a.title,
        publishedAt: new Date(a.published_at),
      },
    ]),
  );

  // Prisma nested writes commit the article and its sources together.
  if (!existing) {
    await prisma.article.create({
      data: { ...where, ...data, sources: { create: [...sources.values()] } },
    });
    return "created";
  }

  // detect changes
  //isDeepStrictEqual() is a built-in Node.js utility that compares the actual contents of two objects.
  const previous = new Map(existing.sources.map((s) => [s.url, s]));
  const changed = [...sources.values()].filter(
    (s) => !isDeepStrictEqual(previous.get(s.url), s),
  );
  const complete =
    !cluster.articles_truncated && sources.size === cluster.articles_total;
  const removed = complete
    ? [...previous.keys()].filter((url) => !sources.has(url))
    : [];
  // no unnecessary database chnage
  const same = (Object.keys(data) as (keyof typeof data)[]).every((key) =>
    isDeepStrictEqual(existing[key], data[key]),
  );
  if (same && !changed.length && !removed.length) return "skipped";

  //The remaining code simply updates the existing article, deletes confirmed removed sources and uses upsert to insert or update changed sources. Everything happens atomically, preserving likes and bookmarks.
  await prisma.article.update({
    where,
    data: {
      ...data,
      sources: {
        deleteMany: { url: { in: removed } },
        upsert: changed.map((source) => ({
          where: { articleId_url: { articleId: existing.id, url: source.url } },
          create: source,
          update: source,
        })),
      },
    },
  });
  return "updated";
}

// brain of sync service

async function run(categories: [Category, Category]) {
  const log = await prisma.syncLog.create({ data: { status: "Running" } });
  const counts = {
    apiRequests: 0,
    articlesFetched: 0,
    articlesCreated: 0,
    articlesUpdated: 0,
  };
  const failures: string[] = []; // error messages
  // Map: key,value -> key always unique , here string : id, event is entire news event i.e value
  const events = new Map<string, Event>(); // stores unique news events using their id
  const situations = new Set<string>();
  let stopped = false; // stop api on critical failure
  let completed = 0; // tracks successful processing to determine final sync status

  // request for the cluster
  async function request<T>(step: string, fetchData: () => Promise<T>) {
    if (stopped) return;
    // quota management
    if (counts.apiRequests >= maxRequests) throw new Error("Request limit");
    counts.apiRequests++;
    try {
      return await fetchData();
    } catch (error) {
      // error management
      const failure = error instanceof ClstrError ? error : undefined;
      failures.push(step + ": " + (failure?.kind ?? "request failed"));
      if (
        failure?.kind === "rate_limit" ||
        failure?.kind === "configuration" ||
        failure?.status === 401 ||
        failure?.status === 403
      )
        stopped = true;
    }
  }

  // collect unique events from selected categories
  try {
    for (const name of categories) {
      const page = await request(name, () =>
        discoverByCategory({ category: name, limit: 2 }),
      );
      if (!page) continue;
      if (!page.data.length) completed++;

      for (const { id } of page.data.slice(0, 2)) {
        if (situations.has(id)) continue; // situations = visitedNode : deduplication : no duplicate api calls
        situations.add(id);
        const result = await request(name + " timeline", () => getTimeline(id));
        if (!result) continue;
        // check for our category : if not then completed
        if (
          !result.timeline.some((e) => categories.some((c) => c === e.category))
        )
          completed++;
        // Situations span categories. Count each cluster against its own category.
        for (const event of result.timeline) {
          // check if new event or not
          const prior = events.get(event.id);
          if (
            !prior ||
            !event.updated_at ||
            (prior.updated_at &&
              Date.parse(event.updated_at) > Date.parse(prior.updated_at))
          )
            events.set(event.id, event);
        }
      }
    }

    // incremental sync : actual db check
    const rows = await prisma.article.findMany({
      where: { clstrId: { in: [...events.keys()] } },
      select: { clstrId: true, sourceUpdatedAt: true },
    });
    const known = new Map(
      rows.map((row) => [row.clstrId, row.sourceUpdatedAt]),
    );
    for (const name of categories) {
      const candidates = [...events.values()].filter((event) => {
        if (event.category !== name) return false;
        const stored = known.get(event.id);
        //We compare metadata first, rather than fetching and comparing the entire article
        if (
          !stored ||
          !event.updated_at ||
          Date.parse(event.updated_at) > stored.getTime()
        )
          return true;
        completed++;
        return false;
      });
      //If we have API quota remaining within our eight-request limit per category, we fetch the uncertain articles and compare their actual content with the database.
      // Recheck undated existing items after new and demonstrably modified items.

      const uncertain = (e: Event) => Number(known.has(e.id) && !e.updated_at);
      // new or confirmed updayed article : 0 & 1: existubng article with unkown sttus
      candidates.sort((a, b) => uncertain(a) - uncertain(b)); // ascending order so hioghest gets selected first
      // actual fetch cluster
      for (const event of candidates.slice(0, 8)) {
        const detail = await request(name + " detail", () =>
          getCluster(event.id),
        );
        if (!detail) continue;
        counts.articlesFetched++;
        try {
          // category wise saving in db
          const outcome = await saveCluster(detail, event);
          if (outcome === "created") counts.articlesCreated++;
          if (outcome === "updated") counts.articlesUpdated++;
          completed++;
        } catch {
          failures.push(name + ": article save failed");
        }
      }
    }
  } catch {
    failures.push("Synchronization interrupted");
  }

  // update final syncLog from running
  return prisma.syncLog.update({
    where: { id: log.id },
    data: {
      ...counts,
      completedAt: new Date(),
      errorMessage: failures.join("; ") || null,
      status: !failures.length
        ? "Success"
        : completed
          ? "PartialSuccess"
          : "Failed",
    },
  });
}

// ensures only 1 sync runs at a time
export async function syncNews(categories: readonly Category[]) {
  const input = pair.parse(categories);
  // A dedicated session holds the lock across requests without a long database transaction.
  const lock = new Client({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 5000,
  });
  await lock.connect();
  try {
    // pg_advisory_lock : attempts to acquire a lock
    const result = await lock.query<{ acquired: boolean }>(
      "SELECT pg_try_advisory_lock(hashtext('newscanvas.news.sync')) AS acquired",
    );
    if (!result.rows[0].acquired) return null; // if not acquired lock : null
    // acquired lock : run
    return await run(input);
  } finally {
    await lock.end();
  }
}

// in run
// - Deduplication: Avoid processing the same content multiple times within one sync.
// - Incremental synchronization: Avoid fetching unchanged content across multiple syncs.
