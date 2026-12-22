// A callback ref also handles statistics that mount after their query resolves.
export function observeSwipeTexture(node: HTMLElement | null) {
  if (!node) return;
  const observer = new IntersectionObserver(([entry]) => {
    node.toggleAttribute('data-texture-visible', entry.isIntersecting);
  });
  observer.observe(node);
  return () => observer.disconnect();
}

