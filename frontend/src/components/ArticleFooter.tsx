import { Sketch } from './Sketch';
import { useOutletContext } from 'react-router';
import type { Theme } from '../api/user.api';
import { useState } from 'react';
import { Bookmark, Heart, Sparkle } from 'lucide-react';
import { useBookmark, useLike } from '../api/interactions';
import type { ArticlePreview } from '../api/news.api';

const published = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
});

export function ArticleFooter({ article }: { article: ArticlePreview }) {
  const like = useLike(article);
  const bookmark = useBookmark(article);
  return <>
    <footer>
      <time dateTime={article.publishedAt}>{published.format(new Date(article.publishedAt))}</time>
      <ActionButton action={like} label={`Like: ${article.title}`} icon={Heart} />
      <ActionButton action={bookmark} label={`Bookmark: ${article.title}`} icon={Bookmark} />
    </footer>
    {like.error && <p role="alert">Could not update like. {like.error.message}</p>}
    {bookmark.error && <p role="alert">Could not update bookmark. {bookmark.error.message}</p>}
  </>;
}

function ActionButton({ action, label, icon: Icon }: {
  action: ReturnType<typeof useLike>;
  label: string;
  icon: typeof Heart;
}) {
  // Keep feedback local to the clicked button, independent of cache updates.
  const [effect, setEffect] = useState<'add' | 'remove' | null>(null);
  const swipe = useOutletContext<Theme>() === "Swipe";
  const kind = Icon === Heart ? "heart" : "bookmark";
  const Particle = Icon === Heart ? Heart : Sparkle;

  return <button type="button" disabled={action.pending}
    aria-label={label} aria-pressed={action.pressed} data-effect={effect}
    onClick={() => {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setEffect(action.pressed ? 'remove' : 'add');
      }
      void action.toggle();
    }}
    onAnimationEnd={event => {
      if (event.animationName.startsWith('action-')) setEffect(null);
    }}>
    {swipe ? <Sketch kind={kind} animate={effect === "add"} /> : <Icon size={18} aria-hidden="true" />}
    {swipe && kind === 'heart' && effect === 'add' && <span className="pigment-drops" aria-hidden="true" />}
    {!swipe && effect === 'add' && <span className="particles" aria-hidden="true">
      {[0, 1, 2, 3, 4].map(i => <Particle key={i} size={7} />)}
    </span>}
  </button>;
}
