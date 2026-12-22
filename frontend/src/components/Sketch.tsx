import heart from '../styles/art/heart.svg';
import bookmark from '../styles/art/bookmark.svg';
import palette from '../styles/art/palette.svg';

const artwork = { heart, bookmark, palette };
const strokes = {
  heart: 'M12 21C9 18 2 13 2.7 7.6 3.3 2.8 9.4 2.6 12 8c2-5.6 9-6.1 9.1-.2C21.5 12.8 15 18.7 12 21Z',
  bookmark: 'M5 3.7 18.6 3l.7 18-7.6-5.3-6.3 5.1Z M7.5 6.3l8.6-.4',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  streak: 'M11 21C2 19 4 13 8 9q-.5 4 2 4c3-4 1-7 3-11 1 5 8 9 7 14-.5 3-4 5.5-9 5Z',
  spark: 'm11 2 2.1 6.7L20 5l-3.5 6.5 5.5 2-7 1.3-2.3 7-2.1-6.8-7 2L8 11 3 8.5l6.3.1Z',
  clock: 'M12 3C0 2 0 21 12 21c13 .3 12-18 0-18Z M11.6 6l.4 6 4 2',
  check: 'm3 12 5.3 6.2Q14 11 21 5 M9 20l6-6',
};

export function Sketch({ kind, size = 24, animate = false }: { kind: keyof typeof strokes | keyof typeof artwork; size?: number; animate?: boolean }) {
  if (kind === 'heart' || kind === 'bookmark' || kind === 'palette') {
    return <img alt="" width={size} height={size} className={'painted-' + kind} src={artwork[kind] + (kind === 'bookmark' && animate ? '#painted' : '')} />;
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={'sketch-' + kind}
    fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={strokes[kind]} />
  </svg>;
}
