import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ArticlePreview } from '../api/news.api';
import { ArticleCard } from './ArticleCard';

export function FeaturedArticle({ articles, midnight = false }: { articles: ArticlePreview[]; midnight?: boolean }) {
  const [slide, select] = useState({ index: 0, previous: -1, direction: 1 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const start = useRef<React.Touch | null>(null);
  const count = articles.length;
  const index = Math.min(slide.index, count - 1);
  const paused = hovered || focused || touching;

  useEffect(() => {
    if (count < 2 || paused) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden || motion.matches) return;
      timer = window.setTimeout(() => {
        select({ index: (index + 1) % count, previous: index, direction: 1 });
      }, 6000);
    }
    schedule();
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
      motion.removeEventListener('change', schedule);
    };
  }, [count, index, paused, slide]);

  if (!count) return null;
  function move(step: number) {
    select({ index: (index + count + step) % count, previous: index, direction: Math.sign(step) });
  }

  return <section className="featured" aria-label="Featured stories" aria-roledescription="carousel"
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }}
    onPointerLeave={() => setHovered(false)}
    onFocus={event => setFocused(event.target.matches(':focus-visible'))}
    onBlur={() => setFocused(false)}
    onKeyDown={event => {
      setFocused(true);
      if (event.altKey || event.ctrlKey || event.metaKey || count === 1) return;
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    }}>
    <div className="slides" data-reverse={slide.direction < 0} aria-live={paused ? 'polite' : 'off'}
      onTouchStart={event => {
        setTouching(true);
        start.current = event.touches.length === 1 ? event.touches[0] : null;
      }}
      onTouchCancel={() => { start.current = null; setTouching(false); }}
      onTouchEnd={event => {
        setTouching(false);
        const from = start.current;
        start.current = null;
        if (!from || count === 1) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - from.clientX;
        if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - from.clientY))) {
          move(dx < 0 ? 1 : -1);
        }
      }}>
      {articles.map((article, i) =>
        <div className="slide" key={article.id} inert={i !== index}
          data-motion={slide.previous < 0 || slide.previous === index ? undefined
            : i === index ? 'enter' : i === slide.previous ? 'exit' : undefined}
          role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`}>
          <ArticleCard article={article} featured />
        </div>
      )}
    </div>
    {midnight && <nav className="night-index" aria-label="Featured story index">
      <small>Featured stories</small>
      {articles.map((article, i) => <button key={article.id} aria-current={index === i || undefined} onClick={() => move(i - index)}>
        <span>{String(i + 1).padStart(2, '0')}</span>{article.title}
      </button>)}
    </nav>}
    {count > 1 && <div className="slide-controls">
      <button aria-label="Previous story" onClick={() => move(-1)}><ChevronLeft /></button>
      {articles.map((article, i) =>
        <button key={article.id} className="slide-dot" aria-label={`Show ${article.category} story`}
          aria-current={i === index ? 'true' : undefined} onClick={() => move(i - index)} />
      )}
      <button aria-label="Next story" onClick={() => move(1)}><ChevronRight /></button>
    </div>}
  </section>;
}
