// A folded page, rising disc and half-rosette share a single baseline.
export function EditionArt() {
  return <svg className="edition-art" viewBox="0 0 600 180" aria-hidden="true" focusable="false">
    <path fill="var(--pistachio)" d="M0 180 180 0h420v180Z" />
    <path fill="var(--plum)" d="M0 180 180 0v180Z" />
    <path fill="var(--coral)" d="M90 180a90 90 0 0 1 180 0Z" />
    <path fill="var(--paper)" d="M180 90a90 90 0 0 1 90 90h-90Z" />
    <path fill="var(--plum)" d="M270 180V90a90 90 0 0 1 180 0v90Z" />
    <g fill="var(--pistachio)">
      {[0, 45, 90, 135].map(angle =>
        <ellipse key={angle} cx="360" cy="100" rx="19" ry="68" transform={`rotate(${angle} 360 100)`} />
      )}
    </g>
    <circle cx="360" cy="100" r="16" fill="var(--coral)" />
    <path fill="var(--coral)" d="M450 0h150v180H450Z" />
    <path fill="var(--plum)" d="M450 0h150L450 180Z" />
    <path fill="var(--paper)" d="M450 0h75a75 75 0 0 1-75 75Z" />
    <path fill="var(--pistachio)" d="M600 180h-75a75 75 0 0 1 75-75Z" />
  </svg>;
}
