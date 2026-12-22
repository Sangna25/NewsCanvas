import { z } from "zod";

export const positiveInt = z
  .string()
  .regex(/^[1-9]\d{0,9}$/)
  .transform(Number)
  .pipe(z.int32().positive());
// cursor indicates where prev page ended
const cursor = z
  .string()
  .max(35)
  .transform((value) => value.split("|"))
  .pipe(z.tuple([z.iso.datetime({ precision: 3 }), positiveInt]))
  .transform(([date, id]) => ({ date: new Date(date), id }));

export const pagination = z.object({
  limit: positiveInt.pipe(z.number().max(50)).default(20),
  cursor: cursor.optional(),
});

// Filter both counts in the query instead of looking up each article separately.
export function preview(userId: number) {
  return {
    id: true,
    title: true,
    summary: true,
    category: true,
    publishedAt: true,
    _count: {
      select: {
        likes: { where: { userId } }, // to tell if specific user has liked a post
        bookmarks: { where: { userId } }, // bookmark a post by user to display
      },
    },
  } as const;
}

// converts count to boolean
export function withFlags<
  T extends { _count: { likes: number; bookmarks: number } },
>({ _count, ...article }: T) {
  return {
    ...article,
    isLiked: _count.likes > 0,
    isBookmarked: _count.bookmarks > 0,
  };
}

// fetch till limit , checks if another page exixts , generates next cursor
export function page<T>(
  rows: T[],
  limit: number,
  cursorFor: (row: T) => string,
) {
  const articles = rows.slice(0, limit);
  const nextCursor =
    rows.length > limit ? cursorFor(articles[limit - 1]) : null;
  return { articles, nextCursor };
}
