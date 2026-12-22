import { Link } from 'react-router';
import type { ArticlePreview } from '../api/news.api';
import { useNewsFeed, useTrending } from '../api/news.queries';
import { ArticleCard } from './ArticleCard';
import { ArticleGrid } from './ArticleGrid';
import { ArticleSkeleton } from './ArticleSkeleton';
import { EmptyState } from './EmptyState';
import { FeedControls } from './NewsFeed';

interface Props {
  featured: ArticlePreview[];
  loading: boolean;
}

export function GazetteFrontPage({ featured, loading }: Props) {
  const feed = useNewsFeed({});
  const trending = useTrending();
  if (loading || (feed.isPending && !featured.length)) return <ArticleSkeleton />;

  // Allocate each story once, keeping provider selection and cursor pages intact.
  const stories = new Map<number, ArticlePreview>();
  for (const story of featured) stories.set(story.id, story);
  for (const page of feed.data?.pages ?? []) {
    for (const story of page.articles) stories.set(story.id, story);
  }
  const top = Array.from(stories.values()).slice(0, 3);
  const [lead, ...secondary] = top;
  for (const story of top) stories.delete(story.id);
  const dispatches = trending.data?.articles
    .filter(story => !top.some(item => item.id === story.id)).slice(0, 5) ?? [];
  for (const story of dispatches) stories.delete(story.id);
  const latest = Array.from(stories.values()).sort((a, b) =>
    Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || b.id - a.id);

  // Balance the two stacked secondary stories when another preview is available.
  const companion = secondary.length === 2 && latest.length > 1 ? latest.shift() : undefined;

  return <>
    {lead ? <div className="edition">
      <div className="edition-lead">
        <ArticleCard article={lead} featured />
        {companion && <ArticleCard article={companion} />}
      </div>
      {secondary.length > 0 && <div className="edition-secondary">
        {secondary.map(story => <ArticleCard article={story} key={story.id} />)}
      </div>}
      <aside>
        <h2><Link to="/trending">Trending Dispatches</Link></h2>
        {trending.isPending && <p role="status">Loading dispatches…</p>}
        {trending.isError && <p role="alert">Dispatches unavailable.
          <button className="feed-button" onClick={() => trending.refetch()}>Retry</button>
        </p>}
        {trending.isSuccess && !dispatches.length && <p>No additional dispatches yet.</p>}
        {dispatches.map(story => <Link key={story.id} to={`/article/${story.id}`}>
          <span>{story.category}</span>{story.title}
        </Link>)}
      </aside>
    </div> : !feed.error && <EmptyState message="No stories are available yet. Check back soon." />}
    {feed.isPending && <ArticleSkeleton />}
    {latest.length > 0 && <>
      <h2 className="latest-heading">Latest Dispatches</h2>
      <ArticleGrid articles={latest} />
    </>}
    <FeedControls feed={feed} />
  </>;
}
