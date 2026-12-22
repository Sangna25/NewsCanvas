import { ArrowDown } from "lucide-react";
import { Fragment } from "react";
import { useOutletContext } from "react-router";
import type { Theme } from "../api/user.api";
import { type FeedOptions, useNewsFeed } from "../api/news.queries";
import { SwipeDeck } from "./SwipeDeck";
import type { ArticlePreview } from "../api/news.api";
import { ArticleGrid } from "./ArticleGrid";
import { ArticleSkeleton } from "./ArticleSkeleton";
import { EmptyState } from "./EmptyState";

const emptyMessages = {
  likes: "No likes yet. Select the heart on a story to find it here.",
  bookmarks: "No bookmarks yet. Bookmark a story to save it for later.",
};

export function NewsFeed(options: FeedOptions & { excludeIds?: number[]; featured?: ArticlePreview[] }) {
  const { category, collection, featured = [] } = options;
  const deck = useOutletContext<Theme>() === "Swipe" && !collection;
  const home = !category && !collection;
  const feed = useNewsFeed(options);
  if (feed.isPending && !featured.length) return <ArticleSkeleton />;

  const articles = feed.data?.pages.flatMap((page) => page.articles) ?? [];
  const stories = articles.filter(item => !options.excludeIds?.includes(item.id));

  return (
    <>
      {home && !deck && (stories.length > 0 || feed.hasNextPage) && (
        <h2 className="latest-heading">Latest stories</h2>
      )}
      {deck ? <SwipeDeck key={category ?? "home"} category={category} articles={[...featured, ...stories]} /> : stories.length > 0 && <ArticleGrid articles={stories} />}
      {!articles.length && !options.excludeIds?.length && !feed.error && (
        <EmptyState
          message={
            collection ? emptyMessages[collection] : category
              ? `No ${category.toLowerCase()} stories yet. Try another category.`
              : "No stories are available yet. Check back soon."
          }
        />
      )}
      <FeedControls feed={feed} />
    </>
  );
}

export function FeedControls({ feed }: { feed: ReturnType<typeof useNewsFeed> }) {
  const theme = useOutletContext<Theme>();
  const editorial = theme === "Editorial";
  const Frame = editorial ? "div" : Fragment;
  const moreLabel = theme === "VintageGazette" ? "Continue Reading" : editorial || theme === "Midnight" ? "Continue reading" : "Load More";
  return (
    <>
      {feed.isRefetching && <p role="status">Updating stories...</p>}
      {feed.error && <p role="alert">{feed.error.message}</p>}
      {(feed.error || feed.hasNextPage) && (
        <Frame>
        <button
          className="feed-button feed-more"
          disabled={feed.isFetching}
          onClick={() =>
            feed.error && !feed.isFetchNextPageError
              ? feed.refetch()
              : feed.fetchNextPage()
          }
        >
          {feed.isFetchingNextPage
            ? "Loading more..."
            : feed.error
              ? "Retry"
              : moreLabel}
          {(editorial || theme === "Midnight") && <ArrowDown aria-hidden="true" size={24} />}
        </button>
        </Frame>
      )}
    </>
  );
}
