import { useLayoutEffect } from 'react';
import { useProfile } from '../api/user.queries';
import { appliedTheme } from '../styles/theme';
import { Bookmark, Heart, Palette } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useMatch } from 'react-router';
import { useNavIndicator } from '../hooks/useNavIndicator';
import { CategoryNav } from '../components/CategoryNav';
import { Footer } from '../components/Footer';
import { ProfileDropdown } from '../components/ProfileDropdown';
import '../styles/light.css';
import '../styles/dark.css';
import '../styles/navigation.css';
import '../styles/icons.css';
import '../styles/gazette.css';
import '../styles/editorial.css';
import '../styles/midnight.css';
import '../styles/swipe.css';
import { Sketch } from '../components/Sketch';

export function MainLayout() {
  const theme = appliedTheme(useProfile().data?.theme);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme !== 'Midnight' && theme !== 'Swipe') return () => { delete root.dataset.theme; };
    const visibility = () => root.toggleAttribute('data-paused', document.hidden);
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      root.removeAttribute('data-paused');
      delete root.dataset.theme;
    };
  }, [theme]);

  const { pathname } = useLocation();
  const editorial = theme === 'Editorial';
  const gazette = theme === 'VintageGazette';
  const today = new Date();
  const sections = useNavIndicator<HTMLDivElement>();
  const home = useMatch('/home');
  const trending = useMatch('/trending');
  const category = useMatch('/category/:category');

  return <div className="reader" onPointerMove={theme === "Midnight" ? event => {
      const card = event.target instanceof Element && event.target.closest<HTMLElement>(".story:not(.article-detail), .masthead, .reading-stats > div, .theme-choice, .feed-button, .save-theme button, .night-reading-title, .article-detail details, .profile-settings, main > h1");
      if (!card || event.pointerType !== "mouse") return;
      const bounds = card.getBoundingClientRect();
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        card.style.setProperty("--arc-x", (76 + 8 * (event.clientX - bounds.left) / bounds.width) + "%");
      }
      card.style.setProperty("--reflection-x", (event.clientX - bounds.left) + "px");
      card.style.setProperty("--reflection-y", (event.clientY - bounds.top) + "px");
    } : undefined}>
    <a className="skip-link" href="#content">Skip to content</a>
    <header className="masthead">
      <nav className="container primary-nav" aria-label="Primary">
        {!gazette && (
          <Link className="wordmark" to="/home">News<span>Canvas</span></Link>
        )}
        {editorial && <span className="edition-label">Editorial Edition</span>}
        <div className="sections" ref={sections}>
          <NavLink to="/home">Home</NavLink>
          <NavLink to="/trending">Trending</NavLink>
        </div>
        <div className="actions">
          <NavLink to="/likes" aria-label="Likes" title="Likes">{theme === "Swipe" ? <Sketch kind="heart" /> : <Heart />}</NavLink>
          <NavLink to="/bookmarks" aria-label="Bookmarks" title="Bookmarks">{theme === "Swipe" ? <Sketch kind="bookmark" /> : <Bookmark />}</NavLink>
          <Link to="/settings" aria-label="Reading themes" title="Reading themes">
            {theme === "Swipe" ? <Sketch kind="palette" size={30} /> : <Palette />}
            {theme !== "Swipe" && <svg className="paint" viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="8" cy="9" r="2" fill="var(--rose)" />
              <circle cx="23" cy="5" r="2.25" fill="var(--cyan)" />
              <circle cx="34" cy="13" r="1.75" fill="var(--amber)" />
            </svg>}
          </Link>
          <ProfileDropdown />
        </div>
      </nav>
      {gazette && <div className="container gazette-title">
        <Link className="wordmark" to="/home">NewsCanvas</Link>
        <div>Your news. Your aesthetic. Your way.</div>
        <time className="gazette-dateline" dateTime={today.toISOString()}>
          {today.toLocaleDateString('en-GB', { dateStyle: 'full' })}
        </time>
      </div>}
      {(home || trending || category) && <CategoryNav />}
    </header>
    <main className="container" data-edition={editorial || theme === "Midnight" || theme === "Swipe" ? pathname.split("/")[1] : undefined} id="content" tabIndex={-1}><Outlet context={theme} /></main>
    <Footer midnight={theme === "Midnight"} editorial={editorial} />
  </div>;
}
