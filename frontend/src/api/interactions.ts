import {
  useMutationState,
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query";
import {
  setBookmarked,
  setLiked,
  type Article,
  type ArticlePage,
  type ArticlePreview,
} from "./news.api";
import { newsKeys } from "./news.queries";

type Field = "isLiked" | "isBookmarked";
type Pages = InfiniteData<ArticlePage>;
const interactions = ["article-interaction"] as const;

//Purpose: Keep the article's Like and Bookmark status consistent across the entire application without making additional API requests.
function updateFlags(
  client: QueryClient,
  article: ArticlePreview,
  field: Field,
  value: boolean,
) {
  const { id } = article;
  let current = { ...article, [field]: value };
  // Patch only one flag against the latest data, including during rollback.
  function patch<T extends ArticlePreview>(item: T): T {
    if (item.id !== id) return item;
    const updated = { ...item, [field]: value };
    current = updated;
    return updated;
  }

  client.setQueryData<{ article: Article }>(
    newsKeys.article(id),
    (data) => data && { article: patch(data.article) },
  );
  for (const queryKey of [newsKeys.trending, newsKeys.featured]) {
    client.setQueryData<{ articles: ArticlePreview[] }>(
      queryKey,
      (data) => data && { articles: data.articles.map(patch) },
    );
  }
  for (const queryKey of [newsKeys.feeds, newsKeys.likes, newsKeys.bookmarks]) {
    client.setQueriesData<Pages>(
      { queryKey },
      (data) =>
        data && {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            articles: page.articles.map(patch),
          })),
        },
    );
  }
  return current;
}

function useInteraction(article: ArticlePreview, field: Field) {
  const client = useQueryClient();
  const mutationKey = [...interactions, article.id, field];
  // A new page can fetch an older server snapshot while this write is pending.
  // mutationState : helps to identify mutation running anywhere in queryClient
  const [optimistic] = useMutationState({
    filters: { mutationKey, status: "pending" },
    select: (mutation) => mutation.state.variables,
  });
  const pending = typeof optimistic === "boolean";
  const pressed = pending ? optimistic : article[field];
  const like = field === "isLiked";
  const listKey = like ? newsKeys.likes : newsKeys.bookmarks;

  const mutation = useMutation({
    mutationKey,
    mutationFn: (value: boolean) =>
      (like ? setLiked : setBookmarked)(article.id, value),
    onMutate: async (value) => {
      // before mutationFn : cancels ongoing matching GET queries.ongoing GET request might return old data
      await client.cancelQueries({
        queryKey: ["news"],
        predicate: (query) =>
          query.queryKey[1] !== "article" || query.queryKey[2] === article.id,
      });
      const updated = updateFlags(client, article, field, value);
      //Immediately add the article to the cached Likes or Bookmarks page without duplicates, while preserving the remaining pages and pagination information.
      if (value) {
        client.setQueryData<Pages>(listKey, (data) => {
          if (
            !data?.pages.length ||
            data.pages.some((p) => p.articles.some((a) => a.id === article.id))
          )
            return data;
          const [first, ...rest] = data.pages;
          return {
            ...data,
            pages: [
              { ...first, articles: [updated, ...first.articles] },
              ...rest,
            ],
          };
        });
      }
    },
    //Confirm the optimistic update on success or reverse it on failure. This reversal is called rollback.
    onSettled: (_data, error, value) => {
      // Restore just this flag on failure, or confirm it on pages loaded during the write.
      const finalValue = error ? !value : value;
      updateFlags(client, article, field, finalValue);
      // Wait for confirmation before removing a card to preserve its position on rollback.
      if (finalValue) return;
      client.setQueryData<Pages>(
        listKey,
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              articles: page.articles.filter((item) => item.id !== article.id),
            })),
          },
      );
    },
  });

  async function toggle() {
    // Check synchronously too: two clicks may arrive before React renders disabled.
    if (client.isMutating({ mutationKey })) return;
    try {
      await mutation.mutateAsync(!article[field]); // initally isLiked and isBookmarked are null
    } catch {
      // The hook exposes the error after rolling back the affected flag.
    } finally {
      // Wait for parallel writes before refreshing shared lists and rankings.
      if (!client.isMutating({ mutationKey: interactions })) {
        void client.invalidateQueries({ queryKey: ["news"] });
      }
    }
  }

  return { toggle, pending, pressed, error: mutation.error };
}

export function useLike(article: ArticlePreview) {
  return useInteraction(article, "isLiked");
}

export function useBookmark(article: ArticlePreview) {
  return useInteraction(article, "isBookmarked");
}

//1. toggle() — Triggers mutateAsync().
// 2. onMutate() — Cancels queries, updates flags and inserts the article into the existing cached Likes list.
// 3. mutationFn() — Updates the database.
// 4. onSettled() — Confirms or reverses the cache changes.
