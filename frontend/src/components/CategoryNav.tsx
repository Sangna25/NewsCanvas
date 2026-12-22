import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLayoutEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { categories } from '../api/news.api';
import { useNavIndicator } from '../hooks/useNavIndicator';

export function CategoryNav() {
  const nav = useNavIndicator<HTMLDivElement>();
  const [left, setLeft] = useState(false);
  const [right, setRight] = useState(false);

  useLayoutEffect(() => {
    const strip = nav.current!;
    const container = strip.parentElement!;
    const last = strip.lastElementChild as HTMLElement;

    function update() {
      // Compare against the full row so the controls cannot cause their own overflow.
      const overflow = last.offsetLeft + last.offsetWidth > container.clientWidth;
      setLeft(overflow && strip.scrollLeft > 1);
      setRight(overflow && strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1);
    }

    const observer = new ResizeObserver(update);
    observer.observe(container);
    observer.observe(strip);
    for (const link of strip.children) observer.observe(link);
    strip.addEventListener('scroll', update);
    update();
    return () => {
      observer.disconnect();
      strip.removeEventListener('scroll', update);
    };
  }, [nav]);

  function scroll(direction: number) {
    const strip = nav.current!;
    strip.scrollBy({ left: direction * strip.clientWidth * 0.8 });
  }

  return <nav className="container category-row" aria-label="Categories">
    {left && <button aria-label="Scroll categories left" onClick={() => scroll(-1)}>
      <ChevronLeft />
    </button>}
    <div className="category-nav" ref={nav}>
      <NavLink to="/home" end>All</NavLink>
      {categories.map(category =>
        <NavLink key={category} to={`/category/${category.toLowerCase()}`}>{category}</NavLink>
      )}
    </div>
    {right && <button aria-label="Scroll categories right" onClick={() => scroll(1)}>
      <ChevronRight />
    </button>}
  </nav>;
}
