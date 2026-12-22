import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma.js";
import {
  page,
  pagination,
  positiveInt,
  preview,
  withFlags,
} from "./article.js";

type Kind = "like" | "bookmark";

// mutate : like, unlike, bookmark, unbookmark
export function mutate(kind: Kind, add: boolean): RequestHandler {
  return async (req, res) => {
    const id = positiveInt.safeParse(req.params.articleId);
    if (!id.success)
      return res.status(400).json({ message: "Invalid article ID." });

    const key = { userId: res.locals.userId as number, articleId: id.data };
    // key :userId, articleId
    const article = await prisma.article.findUnique({
      where: { id: key.articleId },
      select: { id: true },
    });
    if (!article)
      return res.status(404).json({ message: "Article not found." });

    // The composite primary key arbitrates concurrent PUTs. Repeats keep createdAt.
    if (add) {
      //common our query
      const args = { data: key, skipDuplicates: true };
      if (kind === "like") await prisma.like.createMany(args);
      else await prisma.bookmark.createMany(args);
    } else {
      if (kind === "like") await prisma.like.deleteMany({ where: key });
      else await prisma.bookmark.deleteMany({ where: key });
    }
    res.status(204).end();
  };
}

// get bookmark and get like
export function list(kind: Kind): RequestHandler {
  return async (req, res) => {
    const parsed = pagination.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid cursor or limit. Use a limit from 1 to 50.",
      });
    }

    const { cursor, limit } = parsed.data;
    const userId: number = res.locals.userId;
    // Personal lists follow action time, independent of the article's publication date.
    const args = {
      where: {
        userId,
        OR: cursor
          ? [
              { createdAt: { lt: cursor.date } },
              { createdAt: cursor.date, articleId: { lt: cursor.id } },
            ]
          : undefined,
      },
      orderBy: [{ createdAt: "desc" as const }, { articleId: "desc" as const }],
      select: { createdAt: true, article: { select: preview(userId) } },
      take: limit + 1,
    };
    const rows =
      kind === "like"
        ? await prisma.like.findMany(args)
        : await prisma.bookmark.findMany(args);
    const { articles, nextCursor } = page(
      rows,
      limit,
      (row) => `${row.createdAt.toISOString()}|${row.article.id}`,
    );
    res.json({
      articles: articles.map((row) => withFlags(row.article)),
      nextCursor,
    });
  };
}

// - page() — Returns the requested number of articles and generates nextCursor if more records exist.
// - withFlags() — Adds isLiked and isBookmarked boolean values to an article for the current user.
