import { Router } from "express";
import { z } from "zod";
import { Category } from "../generated/prisma/enums.js";
import { prisma } from "../lib/prisma.js";

import { page, pagination, positiveInt, preview, withFlags } from "./article.js";
import { mutate } from "./interactions.js";

const feedQuery = pagination.extend({
  category: z
    .string()
    .toLowerCase()
    .transform(
      (value) =>
        Object.values(Category).find(
          (category) => category.toLowerCase() === value,
        ) ?? null,
    )
    .pipe(z.enum(Category))
    .optional(),
});

export const newsRouter = Router();

newsRouter.get("/", async (req, res) => {
  const parsed = feedQuery.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid category, cursor or limit. Use a limit from 1 to 50.",
    });
  }

  const { category, limit, cursor } = parsed.data;
  // Both sort keys travel in the cursor, so no anchor lookup or count query is needed.
  const articles = await prisma.article.findMany({
    where: {
      category, // ignores if undefined and returns all news
      OR: cursor
        ? [
            { publishedAt: { lt: cursor.date } },
            { publishedAt: cursor.date, id: { lt: cursor.id } },
          ]
        : undefined,
    },
    select: preview(res.locals.userId),
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: limit + 1, // to check whether next page exists
  });

  res.json(page(articles.map(withFlags), limit, row => `${row.publishedAt.toISOString()}|${row.id}`));
});

newsRouter.get("/trending", async (_req, res) => {
  // Count each interaction once, even when a reader both liked and bookmarked.
  const ranked = await prisma.$queryRaw<{ id: number }[]>`
    SELECT a.id
    FROM "Article" a
    CROSS JOIN LATERAL (
      SELECT count(*) AS score
      FROM (
        SELECT 1 FROM "Like" WHERE "articleId" = a.id
        UNION ALL
        SELECT 1 FROM "Bookmark" WHERE "articleId" = a.id
      ) interactions
    ) engagement
    WHERE a."publishedAt" BETWEEN now() - interval '168 hours' AND now()
      AND engagement.score > 0
    ORDER BY engagement.score DESC, a."publishedAt" DESC, a.id DESC
    LIMIT 10
  `;
  res.json({ articles: await rankedPreviews(ranked, res.locals.userId) });
});

newsRouter.get("/featured", async (_req, res) => {
  // Enum order keeps categories stable. Older stories all tie on NULL,
  // so publication time alone determines the fallback for each category.
  const ranked = await prisma.$queryRaw<{ id: number }[]>`
    SELECT DISTINCT ON (category) id
    FROM "Article"
    WHERE "publishedAt" <= now()
    ORDER BY category,
      CASE WHEN "publishedAt" >= now() - interval '24 hours'
        THEN "significanceScore" END DESC NULLS LAST,
      "publishedAt" DESC, id DESC
    LIMIT 8
  `;
  res.json({ articles: await rankedPreviews(ranked, res.locals.userId) });
});

async function rankedPreviews(ranked: { id: number }[], userId: number) {
  if (!ranked.length) return [];

  // A single batched preview lookup does not guarantee the ranking order.
  const rows = await prisma.article.findMany({
    where: { id: { in: ranked.map(row => row.id) } },
    select: preview(userId),
  });
  const positions = new Map(ranked.map(({ id }, index) => [id, index]));
  rows.sort((a, b) => positions.get(a.id)! - positions.get(b.id)!);
  return rows.map(withFlags);
}

newsRouter.get("/:articleId", async (req, res) => {
  const id = positiveInt.safeParse(req.params.articleId);
  if (!id.success)
    return res.status(400).json({ message: "Invalid article ID." });

  const article = await prisma.article.findUnique({
    where: { id: id.data },
    select: {
      ...preview(res.locals.userId),
      summaryFull: true,
      sources: {
        select: { title: true, sourceHost: true, url: true, publishedAt: true },
        orderBy: { id: "asc" },
      },
    },
  });
  if (!article) return res.status(404).json({ message: "Article not found." });
  res.json({ article: withFlags(article) });
});

for (const kind of ["like", "bookmark"] as const) {
  newsRouter.route(`/:articleId/${kind}`)
    .put(mutate(kind, true))
    .delete(mutate(kind, false));
}
