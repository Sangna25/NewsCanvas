import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNewsFeed, type useFeatured } from "../api/news.queries";
import { EditionArt } from "./EditionArt";
import { ArticleCard } from "./ArticleCard";
import { ArticleGrid } from "./ArticleGrid";
import { ArticleSkeleton } from "./ArticleSkeleton";
import { EmptyState } from "./EmptyState";
import { FeedControls } from "./NewsFeed";

export function Magazine({ featured }: { featured: ReturnType<typeof useFeatured> }) {
  const feed = useNewsFeed({});
  const today = new Date();
  // Preserve the featured order, then append unseen stories in cursor order.
  const stories = new Map(featured.data?.articles.map(article => [article.id, article]));
  for (const page of feed.data?.pages ?? []) {
    for (const article of page.articles) {
      if (!stories.has(article.id)) stories.set(article.id, article);
    }
  }
  const featuredCards = Array.from(stories.values()).slice(0, 4);
  const remaining = Array.from(stories.values()).slice(4);
  const [order, setOrder] = useState<number[]>([]);
  const lastSwap = useRef("");
  const cardsById = new Map(featuredCards.map(card => [card.id, card]));
  const coverStories = order.length === featuredCards.length && order.every(id => cardsById.has(id))
    ? order.map(id => cardsById.get(id)!)
    : featuredCards;
  const [inView, setInView] = useState(false);
  const heightBefore = useRef(0);
  const slotIds = coverStories.map(card => card.id).join(",");
  const count = featuredCards.length;
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const spread = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<Element, DOMRect>());


  function shuffle(ids: number[]) {
    heightBefore.current = spread.current?.offsetHeight ?? 0;
    positions.current = new Map(
      Array.from(spread.current?.children ?? [], card => [card, card.getBoundingClientRect()]),
    );
    const pairs: [number, number][] = [];
    for (let a = 0; a < count; a++) {
      for (let b = a + 1; b < count; b++) {
        if (lastSwap.current !== `${a}:${b}`) pairs.push([a, b]);
      }
    }
    if (!pairs.length) return;
    const [a, b] = pairs[Math.floor(Math.random() * pairs.length)];
    lastSwap.current = `${a}:${b}`;
    setOrder(() => {
      const next = [...ids];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  }

  useLayoutEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const grid = spread.current;
      if (grid && heightBefore.current && grid.offsetHeight !== heightBefore.current) {
        grid.animate([{ height: heightBefore.current + "px" }, { height: grid.offsetHeight + "px" }],
          { duration: 800, easing: "cubic-bezier(.2,.7,.3,1)" });
      }
      for (const [card, before] of positions.current) {
        if (!spread.current?.contains(card)) continue;
        const after = card.getBoundingClientRect();
        card.animate([
          { transform: `translate(${before.x - after.x}px, ${before.y - after.y}px) scale(${before.width / after.width}, ${before.height / after.height})`, transformOrigin: "top left" },
          { transform: "none", transformOrigin: "top left" },
        ], { duration: 800, easing: "cubic-bezier(.2,.7,.3,1)" });
      }
    }
    positions.current.clear();
  }, [order]);

  useEffect(() => {
    const grid = spread.current;
    if (!grid) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(grid);
    return () => observer.disconnect();
  }, [count, featured.isPending]);

  useEffect(() => {
    if (count < 2 || hover || focus || !inView) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden && !preference.matches) timer = window.setTimeout(() => shuffle(slotIds.split(",").map(Number)), 6000);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    preference.addEventListener("change", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      preference.removeEventListener("change", schedule);
    };
  }, [count, slotIds, hover, focus, inView]);

  return <div className="magazine">
    <header className="magazine-date">
      <div>
        <span>Daily edition</span>
        <h1>The <em>Edit</em></h1>
        <time dateTime={today.toISOString()}>
          {today.toLocaleDateString(undefined, { dateStyle: "full" })}
        </time>
      </div>
      <EditionArt />
    </header>
    {featured.isError && <div role="alert">
      Featured stories could not be loaded.
      <button className="feed-button" disabled={featured.isFetching}
        onClick={() => featured.refetch()}>Retry</button>
    </div>}
    {featured.isPending ? <ArticleSkeleton featured /> : <>
      {count > 0 && <section aria-label="Featured stories"
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        onFocus={() => setFocus(true)}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false);
        }}>
        <div className="cover-spread" ref={spread}>
          {coverStories.map((article, index) => article &&
            <ArticleCard key={article.id} article={article} featured={index === 0} />)}
        </div>
      </section>}
      {remaining.length > 0 && <>
        <h2 className="more-stories">Further reading</h2>
        <ArticleGrid articles={remaining} />
      </>}
      {feed.isPending && <ArticleSkeleton />}
      {!count && feed.isSuccess && !featured.error &&
        <EmptyState message="No stories are available yet. Check back soon." />}
      <FeedControls feed={feed} />
    </>}
  </div>;
}
