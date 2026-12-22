import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { getArticle, getBookmarks, getFeatured, getLikes, getNews, getTrending, type Category } from "./news.api";

export const newsKeys = {
  feeds: ["news", "feed"] as const,
  likes: ["news", "likes"] as const,
  bookmarks: ["news", "bookmarks"] as const,
  feed: (category?: Category) => ["news", "feed", category ?? "all"] as const,
  article: (id: number | null) => ["news", "article", id] as const,
  featured: ["news", "featured"] as const,
  trending: ["news", "trending"] as const,
};

export type FeedOptions =
  | { category?: Category; collection?: never }
  | { collection: "likes" | "bookmarks"; category?: never };

export function useNewsFeed({ category, collection }: FeedOptions) {
  return useInfiniteQuery({
    queryKey: collection ? newsKeys[collection] : newsKeys.feed(category),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam: cursor, signal }) => {
      if (collection === "likes") return getLikes({ cursor }, signal);
      if (collection === "bookmarks") return getBookmarks({ cursor }, signal);
      return getNews({ category, cursor }, signal);
    },
    getNextPageParam: (page) => page.nextCursor,
  });
}

export function useFeatured() {
  return useQuery({
    queryKey: newsKeys.featured,
    queryFn: ({ signal }) => getFeatured(signal),
  });
}

export function useTrending() {
  return useQuery({
    queryKey: newsKeys.trending,
    queryFn: ({ signal }) => getTrending(signal),
  });
}

export function useArticle(id: number | null) {
  return useQuery({
    queryKey: newsKeys.article(id), // ['news', 'article', 5]
    enabled: id !== null, //5 !== null     // true
    queryFn: ({ signal }) => getArticle(id!, signal), //AbortSignal object used for cancellation.
  });
}
