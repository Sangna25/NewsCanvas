import { request } from "./client";

export const categories = [
  "Politics",
  "Business",
  "Technology",
  "Health",
  "Sports",
  "Culture",
  "International",
  "Crime",
] as const;
export type Category = (typeof categories)[number];

export interface ArticlePreview {
  id: number;
  title: string;
  summary: string;
  category: Category;
  publishedAt: string;
  isLiked: boolean;
  isBookmarked: boolean;
}

export interface Article extends ArticlePreview {
  summaryFull: string;
  sources: {
    title: string;
    sourceHost: string;
    url: string;
    publishedAt: string;
  }[];
}

export interface ArticlePage {
  articles: ArticlePreview[];
  nextCursor: string | null;
}

export interface Pagination {
  limit?: number;
  cursor?: string | null;
}

function list(
  path: "news" | "likes" | "bookmarks",
  { limit, cursor }: Pagination,
  signal?: AbortSignal,
  category?: Category | Lowercase<Category>,
) {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set("limit", String(limit));
  if (cursor != null) params.set("cursor", cursor);
  if (category) params.set("category", category.toLowerCase());
  return request<ArticlePage>(params.size ? path + "?" + params : path, {
    signal,
  });
}

export function getNews(
  options: Pagination & { category?: Category | Lowercase<Category> } = {},
  signal?: AbortSignal,
) {
  return list("news", options, signal, options.category);
}

export function getFeatured(signal?: AbortSignal) {
  return request<{ articles: ArticlePreview[] }>("news/featured", { signal });
}

export function getTrending(signal?: AbortSignal) {
  return request<{ articles: ArticlePreview[] }>("news/trending", { signal });
}

export function getArticle(articleId: number, signal?: AbortSignal) {
  return request<{ article: Article }>(`news/${articleId}`, { signal });
}

export function getLikes(options: Pagination = {}, signal?: AbortSignal) {
  return list("likes", options, signal);
}

export function getBookmarks(options: Pagination = {}, signal?: AbortSignal) {
  return list("bookmarks", options, signal);
}

export function setLiked(articleId: number, liked: boolean) {
  return request<void>(`news/${articleId}/like`, {
    method: liked ? "PUT" : "DELETE",
  });
}

export function setBookmarked(articleId: number, bookmarked: boolean) {
  return request<void>(`news/${articleId}/bookmark`, {
    method: bookmarked ? "PUT" : "DELETE",
  });
}
