// validation rules used by client.ts

import { z } from "zod";

export const category = z.enum([
  "politics",
  "business",
  "technology",
  "health",
  "sports",
  "culture",
  "international",
  "crime",
]);
export type Category = z.infer<typeof category>;

const text = z.string().min(1);
const timestamp = z.iso.datetime({ offset: true });
const count = z.int().nonnegative();
const item = z.object({
  id: text,
  slug: text,
  title: text,
  category: text,
  countries: z.array(text),
  significance_score: z.int(),
});

export const situations = z.object({
  data: z.array(
    item.extend({
      categories: z.array(text),
      summary_preview: z.string(),
      cluster_count: count,
      source_count: count,
      first_seen: timestamp,
      last_updated: timestamp,
      latest_cluster_title: z.string().nullable(),
    }),
  ),
  next_cursor: text.nullish(),
});

const event = item.extend({
  summary: z.string(),
  published_at: timestamp,
  updated_at: timestamp.nullish(),
  sources: count,
});

export const timeline = z.object({
  data: z.object({
    id: text,
    slug: text,
    last_updated: timestamp.optional(),
    timeline: z.array(event),
    timeline_cursor: z.object({
      has_more: z.boolean(),
      next_before: text.nullish(),
      remaining_count: count,
      total_count: count,
    }),
  }),
});

export const cluster = z.object({
  data: event.extend({
    summary_full: text,
    keywords: z.array(text),
    articles: z.array(
      z.object({
        source_host: text,
        url: z.httpUrl(),
        title: z.string(),
        published_at: timestamp,
      }),
    ),
    articles_total: count,
    articles_truncated: z.boolean(),
    merged_into_shown: z.boolean().optional(),
    situation: z
      .object({
        id: text,
        title: text,
        slug: text,
        cluster_count: count,
      })
      .nullable(),
  }),
});
