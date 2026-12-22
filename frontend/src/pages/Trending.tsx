import { useOutletContext } from "react-router";
import type { Theme } from "../api/user.api";
import { useTrending } from "../api/news.queries";
import { ArticleGrid } from "../components/ArticleGrid";
import { ArticleSkeleton } from "../components/ArticleSkeleton";
import { EmptyState } from "../components/EmptyState";

export function Trending() {
  const theme = useOutletContext<Theme>();
  const midnight = theme === "Midnight";
  const { data, isPending, isFetching, error, refetch } = useTrending();
  return (
    <>
      <h1>{theme === "Swipe" ? "In the spotlight." : midnight ? "Trending" : "Trending"}{midnight && <small>The stories readers are following.</small>}</h1>
      {isPending ? (
        <ArticleSkeleton />
      ) : (
        data &&
        (data.articles.length ? (
          <ArticleGrid articles={data.articles} ranked />
        ) : (
          <EmptyState message="No stories are trending yet. Check back as readers like and bookmark recent articles." />
        ))
      )}
      {isFetching && data && <p role="status">Updating rankings...</p>}
      {error && (
        <p role="alert">
          {error.message}{" "}
          <button
            className="feed-button"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            Retry
          </button>
        </p>
      )}
    </>
  );
}
