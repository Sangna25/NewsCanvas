import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router';

export function useNavIndicator<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const nav = ref.current;
    const link = nav?.querySelector<HTMLElement>('a[aria-current="page"]');
    if (!nav || !link) return;

    const measure = () => {
      nav.style.setProperty('--link-x', link.offsetLeft + 'px');
      nav.style.setProperty('--link-width', link.offsetWidth + 'px');
      if (nav.scrollWidth > nav.clientWidth) {
        link.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    observer.observe(link);
    return () => observer.disconnect();
  }, [pathname]);

  return ref;
}
