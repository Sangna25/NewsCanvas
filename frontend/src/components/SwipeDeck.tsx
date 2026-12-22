import { useRef, useState, type PointerEvent } from 'react';
import type { ArticlePreview } from '../api/news.api';
import { ArticleCard } from './ArticleCard';
import { Sketch } from './Sketch';

export function SwipeDeck({ articles, category }: { articles: ArticlePreview[]; category?: string }) {
  const [selected, select] = useState<number>();
  const index = Math.max(0, articles.findIndex(item => item.id === selected));
  const gesture = useRef<{ id: number; start: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const surface = useRef<HTMLDivElement>(null);
  const arrival = useRef<Animation | null>(null);

  function move(step: number) {
    const next = articles[index + step];
    if (!next) return;
    select(next.id);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      arrival.current?.cancel();
      arrival.current = surface.current?.animate([
        { transform: 'translateX(' + step * 24 + 'px) rotate(' + step * 2 + 'deg)' },
        { transform: 'translateX(' + -step * 3 + 'px) rotate(-.3deg)', offset: .72 },
        { transform: 'none' },
      ], { duration: 340, easing: 'ease-out' }) ?? null;
    }
  }

  function finish(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const drag = gesture.current;
    if (!drag || event.pointerId !== drag.id) return;
    gesture.current = null;
    const node = event.currentTarget;
    const distance = event.clientX - drag.start;
    suppressClick.current = drag.moved;
    const releasedTransform = node.style.transform;
    delete node.dataset.dragging;
    node.style.removeProperty('transform');
    if (!cancelled && drag.moved && Math.abs(distance) > Math.min(85, node.clientWidth * .18)) {
      const step = distance < 0 ? 1 : -1;
      if (articles[index + step]) {
        move(step);
        return;
      }
    }
    if (releasedTransform && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      arrival.current = node.animate([
        { transform: releasedTransform },
        { transform: 'none' },
      ], { duration: 420, easing: 'linear(0, .23 12%, .64 27%, .93 43%, 1.035 59%, 1.014 78%, 1)' });
    }
  }

  if (!articles.length) return null;
  return <section className="swipe-deck" data-category={category} aria-label={category ? category + ' news deck' : 'Daily news deck'}
    tabIndex={0} onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowRight' ? 1 : -1);
      }
    }}>
    <div className="sketch-stack" data-finish={["wash", "pearl", "ocean"][index % 3]}>
      {[-1, 1].map(step => {
        const adjacent = articles[index + step];
        return adjacent && <div key={step} aria-hidden="true" className="deck-underleaf" data-step={step}>
          <span className="story-label">{adjacent.category}</span>
          <h2>{adjacent.title}</h2>
        </div>;
      })}
      <div className="sketch-sheet" ref={surface} onDragStart={event => event.preventDefault()}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          arrival.current?.cancel();
          suppressClick.current = false;
          gesture.current = { id: event.pointerId, start: event.clientX, moved: false };
        }}
        onPointerMove={event => {
          const drag = gesture.current;
          if (!drag || drag.id !== event.pointerId) return;
          const dx = event.clientX - drag.start;
          if (!drag.moved && Math.abs(dx) < 6) return;
          drag.moved = true;
          const node = event.currentTarget;
          node.setPointerCapture(event.pointerId);
          node.dataset.dragging = dx < 0 ? 'next' : 'previous';
          const offset = Math.max(-node.clientWidth * .42, Math.min(node.clientWidth * .42, dx * .72));
          node.style.transform = 'translateX(' + offset + 'px) rotate(' + Math.max(-3, Math.min(3, offset / 36)) + 'deg)';
        }}
        onPointerUp={event => finish(event)} onPointerCancel={event => finish(event, true)}
        onLostPointerCapture={event => { if (event.target === event.currentTarget) finish(event, true); }}
        onPointerLeave={event => { if (!gesture.current?.moved) gesture.current = null; }}
        onClickCapture={event => {
          if (event.detail && suppressClick.current) { event.preventDefault(); event.stopPropagation(); }
        }}>
        <ArticleCard key={articles[index].id} article={articles[index]} />
      </div>
    </div>
    <div className="sketch-controls">
      <span className="deck-note">Swipe to turn</span>
      <button aria-label="Previous card" disabled={index === 0} onClick={() => move(-1)}><Sketch kind="arrow" /></button>
      <output aria-live="polite">{index + 1} / {articles.length}</output>
      <button aria-label="Next card" disabled={index + 1 === articles.length} onClick={() => move(1)}><Sketch kind="arrow" /></button>
    </div>
  </section>;
}
