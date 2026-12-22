# NewsCanvas progress

## Completed

- Product planning completed and architecture direction approved.
- CLSTR selected as the news provider and its API manually tested through Postman.
- Sample results confirmed summary availability, original publisher links and coverage of Indian news and Bollywood.
- Image-free design approved and an initial Vintage Gazette design explored.
- Initial product, design and engineering documentation created.
- Applied a scoped Effect 3.22.1 override for @prisma/config. Both npm audits passed. Recheck the override when updating Prisma.
- Configured Prisma 7 with PostgreSQL, applied the initial newscanvas migration and verified all seven application tables through the generated client. Backend TypeScript build passed.

- Adopted Better Auth database sessions in place of custom JWT management. Applied the incremental Session, Account and Verification migration to local newscanvas and verified no schema drift.
- Implemented passwordless email OTP, Google sign-in, username onboarding, session restoration and logout with plain React screens and Express. Both production builds passed. Simulated delivery in a rolled-back transaction verified OTP login, cooldown, username persistence, session lookup and logout.

- Added nested React Router routes and shared Better Auth guards. Username onboarding submits the detected timezone and refreshes the session. Future feature pages remain placeholders.

- Implemented manual two-category news sync with a 22-request cap, PostgreSQL overlap protection and atomic article/source writes. Verified with mocked CLSTR responses and rolled-back database writes.
- Added opt-in node-cron scheduling (NEWS_SYNC_ENABLED=true) in Asia/Kolkata at 06:00, 12:00, 18:00 and midnight. Verified category pairs, startup and graceful shutdown with mocked sync calls.

- Added authenticated PostgreSQL news feeds with category filtering and cursor pagination, plus article details with full summaries and publisher links. Verified locally with rolled-back fixtures.

- Implemented authenticated, idempotent likes and bookmarks with cursor-paginated personal lists and per-user flags on news previews and details. Verified with two sessions and rolled-back local fixtures.

- Added authenticated GET /api/news/trending. PostgreSQL ranks up to ten articles published in the last seven days by total likes plus bookmarks, then publication time and ID descending. Verified with rolled-back fixtures.

- Added authenticated profile reads, username changes after onboarding and theme updates. Verified ownership, duplicate handling and Better Auth session refresh using rolled-back fixtures.

- Added authenticated GET /api/reading-stats with timezone-aware 30-second streaks and total seconds. Verified day boundaries, gaps, consecutive days and user isolation with rolled-back fixtures. Added authenticated POST /api/reading-activity for 1-30 second increments. ReadingSubmission retains each user and request UUID pair until user deletion. Verified concurrent retries, atomic increments, rollback and isolation on local PostgreSQL.

- Added a session-scoped TanStack Query provider and typed credentialed frontend API functions for news, interactions, profile settings and reading activity. Configure VITE_BACKEND_URL for both Better Auth and API requests.

- Connected Home, Category and Trending to the news API with TanStack Query. Added cursor pagination, separate category caches, ranked and featured previews, responsive grids, loading, retry and empty states. Browser checks used mocked responses.

- Stage 4 added validated article queries, full AI-labelled summaries and collapsible original coverage. Active reading uses a 60-second idle cutoff and serialized submissions of up to 30 seconds. Retries reuse UUIDs and recheck the session. Mock browser checks covered visibility, retries, session changes and navigation cleanup. Final sends on page exit are best effort.

- Reading time pauses on window blur. Focus resumes counting only while visible and before the existing idle deadline. Controlled-clock checks covered batching, hidden tabs, idle recovery and listener/timer cleanup.

- Stage 5 enabled optimistic likes and bookmarks on previews and article details. Personal lists share cursor pagination and feed states. Mock browser checks covered parallel mutations, duplicate clicks, field-level rollback, cached and newly opened pages, removal and pagination. Live integration testing is deferred to final testing.

- Stage 6 added profile details, username editing with Better Auth session refresh, reading statistics refreshed after successful submissions, and saved theme selection. TypeScript, production build and mocked browser checks passed for validation, errors, navigation updates, reading time and preference restoration. Live integration testing remains deferred.

## Current status

The independent React/Vite frontend and Express backend are initialized with strict TypeScript. Both production builds and development servers passed manual checks. GET /health returned JSON with the expected local CORS header. Routing checks used simulated browser responses. Live SMTP and Google OAuth flows still need end-to-end verification after the refactor. The authenticated layout and default Light theme foundation are in place. Profile, reading statistics and Settings are integrated. Light, Dark, Vintage Gazette and Editorial are available across authenticated pages.

## Approved frontend direction

- Shared navigation uses Lucide icons, a profile dropdown and route-based categories independent of theme selection. Light uses Playfair Display headlines and Inter body text. The palette opens Settings.
- Home shows the current date, "Your daily briefing", a category carousel with autoplay and manual controls and a latest stories grid.
- Categories show a category heading and filtered grid. Trending uses a ranked grid. Likes and Bookmarks share the reusable article grid.
- Use three columns on desktop, two on tablet and one on mobile. Use subtle category accent colours, skeleton loading states and Load More pagination.
- Cards show headline, summary, publication time, like and bookmark controls. Keep articles image-free and avoid complex masonry layouts.
- Article reading uses a clean single column.

## Stage 7A completed

- Refined Light theme contrast, navigation indicators, profile menu, card feedback and interaction animations with reduced-motion support.
- Authenticated GET /api/news/featured selects one story per category by significance in the past 24 hours, then publication time and ID. Older categories fall back to their newest story.
- Home supports arrows, indicators and swipe. Featured previews share optimistic interaction updates and are excluded from Latest stories without changing cursors. Trending retains engagement ranking.
- Both TypeScript checks and builds passed. Rolled-back PostgreSQL fixtures verified selection and flags. Mocked Edge checks covered navigation, mobile layout, swipe, pagination, cache updates, rollback and reduced motion. Live integration remains deferred.

## Stage 7A ? Dark theme and shared theme architecture

- MainLayout derives the root data-theme attribute from the cached profile. Successful preference updates switch themes immediately. The attribute is cleared when the authenticated layout unmounts.
- Light remains the default. Dark overrides shared CSS variables. Settings shows the applied theme separately from the saved preference. Preview-only options keep their individual previews and use Light until implemented.
- Frontend TypeScript and production build passed. Mocked Edge checks covered all authenticated sections, save success and failure, refresh, fallback and responsive layouts at 1200, 768 and 375px. Live integration remains deferred.

## Vintage Gazette

- Added a self-hosted UnifrakturMaguntia masthead, dated utility bar, ruled newspaper layout and responsive reading columns. Profile, Settings, collections and footer use the same scoped print styles.
- The front page combines featured stories, trending dispatches and paginated previews. It deduplicates IDs and reuses existing article actions, pagination and queries. Light and Dark retain their carousel.
- Frontend TypeScript and production build passed. Mocked Edge checks covered theme persistence, navigation, sparse and overlapping feeds, pagination, article actions, source disclosure and desktop, tablet and mobile layouts. No live provider calls.

## Editorial ? The Magazine Edition

- Editorial uses a geometric cover, alternating 7:5 and 5:7 story spreads, a ranked index and personal collections. Featured order, duplicate filtering and cursor pagination are preserved.
- Fraunces and Inter pair with plum, pistachio, coral and off-white. The palette opens Settings, which owns the theme gallery stylesheet and retains the edition preferences. The four Editorial cover positions swap article IDs with an 800ms layout animation. Autoplay pauses for hover, focus, hidden tabs, offscreen covers and reduced motion. The Editorial gallery uses the shared previews in a scoped responsive layout, with a compact magazine colophon. Mocked Edge verification covered three swaps, article interactions, theme restoration and desktop and mobile rendering.
- Frontend TypeScript and production build passed. Mocked Edge checks covered theme switching and refresh, article actions, cursor pagination, source disclosure and authenticated routes at desktop, tablet and mobile widths. Live integration remains deferred.

## Next task

The user will choose the next implementation task.

- Midnight is available as a persisted reading theme with smoked-glass pages, indexed featured carousel and split edition selector. TypeScript and production build passed. Mocked Edge checks covered all eight page types at 1200px and 375px, carousel cycling, reflections, interactions and reduced motion.

- Midnight now confines condensation to the Home opening and selected panels, pairs matte stories with pointer-responsive rims, and presents six Settings editions. TypeScript and production build passed. Mocked Edge checks covered eight page types at 1200px and 375px, carousel cycling, pointer coordinates, individual statistics textures and grid sizing.

- Midnight refinements verified in mocked Edge at 1200px and 375px: full-width refracting headings, category-coloured cursor illumination and fade-out, asymmetric Profile statistics, ice-blue Settings selection and corrected status separator. Reduced-motion heading check, TypeScript and production build passed.

- Finalized the six-edition collection across frontend, validation and PostgreSQL. Applied the transactional retirement migration to local newscanvas, verified both existing users retained their preferences and tested conversion to Light with isolated fixtures. Regenerated Prisma Client. Both builds passed. Mocked Edge covered eight Midnight pages at desktop and mobile widths, including the recoloured headings, Profile statistics, six-edition gallery and cursor lighting.

## Swipe

Swipe is selectable and uses the existing theme preference, feed and action APIs. The frontend production build passed. Vite served all three Fontsource stylesheets and WOFF2 assets. Mocked Edge checks covered eight routes at 1200px and 375px. Deck buttons, keyboard arrows and desktop dragging passed. Mobile dragging from a paragraph still ends early when pointer capture transfers to the card.

### Swipe - The Art of Reading

Replaced the sketchbook design across all eight page types with local ocean, pearl and pigment textures, painted navigation icons and Lora headings. Fixed mobile swipes starting on child elements. Production build passed. Mocked Edge checks at 1200px and 375px covered layout, loaded fonts, featured selection and exclusion, pagination, deck controls, mouse and touch input, reduced motion and theme restoration. No live provider calls.

- Refined Swipe with a full-page painted Home canvas, ivory cards, edge blooms, sliding category and featured highlights, action feedback and a directional under-card reveal. The production build passed. Mocked Edge checks at 1200px and 375px covered all eight routes, hover entry and exit, category highlight alignment and scrolling, reduced motion, keyboard controls, desktop dragging and mobile swiping.
