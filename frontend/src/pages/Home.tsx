import { observeSwipeTexture } from "../styles/observeSwipeTexture";
import { HomePigment } from '../components/HomePigment';
import type { ArticlePreview } from '../api/news.api';
import { ArticleCard } from '../components/ArticleCard';
import { Sketch } from '../components/Sketch';
import '../styles/swipe-home.css';
import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router';
import type { Theme } from '../api/user.api';
import { Magazine } from '../components/Magazine';
import { GazetteFrontPage } from '../components/GazetteFrontPage';
import { useFeatured } from '../api/news.queries';
import { FeaturedArticle } from '../components/FeaturedArticle';
import { NewsFeed } from '../components/NewsFeed';

function FeaturedSketch({ articles }: { articles: ArticlePreview[] }) {
  const [selected, setSelected] = useState<number>();
  const current = articles.find(article => article.id === selected) ?? articles[0];
  const list = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const node = list.current;
    const row = node?.querySelector<HTMLElement>('button[aria-pressed="true"]')?.parentElement;
    if (!node || !row) return;
    const measure = () => {
      node.style.setProperty('--row-y', row.offsetTop + 'px');
      node.style.setProperty('--row-height', row.offsetHeight + 'px');
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const item of node.children) observer.observe(item);
    return () => observer.disconnect();
  }, [current?.id, articles]);
  if (!current) return null;

  return <section className="sketch-feature" aria-label="Featured stories">
    <div ref={observeSwipeTexture} className="sketch-lead" id="swipe-featured-story">
      <ArticleCard key={current.id} article={current} />
    </div>
    <div className="sketch-index">
      <h2>Featured stories</h2>
      <ol ref={list}>{articles.map(article => <li key={article.id}>
        <button type="button" aria-controls="swipe-featured-story" aria-pressed={article.id === current.id}
          onClick={() => setSelected(article.id)}>
          <Sketch kind="arrow" size={20} /><span>{article.title}</span>
        </button>
      </li>)}</ol>
    </div>
  </section>;
}

export function Home() {
  const theme = useOutletContext<Theme>();
  const gazette = theme === 'VintageGazette';
  const featured = useFeatured();
  const available = featured.data?.articles ?? [];
  const articles = theme === "Midnight" ? available.slice(0, 4) : available;
  const today = new Date();
  if (theme === 'Editorial') return <Magazine featured={featured} />;
  if (theme === 'Swipe') return <div className="swipe-home">
    <HomePigment />
    <header className="sketch-dateline">
      <h1>The daily canvas.</h1>
      <time>{today.toLocaleDateString(undefined, { dateStyle: 'full' })}</time>
    </header>
    {featured.isPending && <p role="status">Loading featured stories...</p>}
    {featured.isError && <p role="alert">Featured stories could not be loaded. <button onClick={() => featured.refetch()}>Retry</button></p>}
    <FeaturedSketch articles={available} />
    {!featured.isPending && <section className="sketch-latest" aria-labelledby="swipe-latest">
      <h2 id="swipe-latest">Discover more
      </h2>
      <NewsFeed excludeIds={available.map(article => article.id)} />
    </section>}
  </div>;
  const Hero = theme === "Midnight" ? "div" : Fragment;
  return <>
    <Hero>
    {theme === 'Midnight' ? <header className="night-opening">
      <small>The Midnight Edition</small>
      <h1>While the world <span>sleeps.</span></h1>
      <time>{today.toLocaleDateString(undefined, { dateStyle: 'full' })}</time>
    </header> : gazette ? <header className="edition-heading">
      <h1>Front Page</h1>
      <span>Today's Edition</span>
    </header> : <header className="feed-heading">
      <time dateTime={today.toISOString()}>
        {today.toLocaleDateString(undefined, { dateStyle: 'full' })}
      </time>
      <h1>Your daily <span>briefing.</span></h1>
      <p>Stay informed, one story at a time.</p>
    </header>}
    {!gazette && featured.isPending && (
      <div className="story skeleton story-featured" role="status" aria-label="Loading featured stories" />
    )}
    {featured.isError && <div role="alert">
      Featured stories could not be loaded.
      <button className="feed-button" disabled={featured.isFetching}
        onClick={() => featured.refetch()}>Retry</button>
    </div>}
    {!gazette && articles.length > 0 && <FeaturedArticle midnight={theme === "Midnight"} articles={articles} />}
    </Hero>
    {gazette ? <GazetteFrontPage featured={articles} loading={featured.isPending} /> : <NewsFeed excludeIds={articles.map(article => article.id)} />}
  </>;
}
