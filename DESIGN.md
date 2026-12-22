# NewsCanvas design

## Confirmed direction

The entire application is image-free. Headlines, summaries and editorial layouts carry the reading experience. A theme applies to both the homepage and the article page and includes its own reading interactions.

### Homepage

Display a news grid with headlines and short previews. Provide category navigation, trending news, theme selection, likes and bookmarks.

### Article page

Present one complete AI-generated summary at a time. Include original publisher links and previous and next article navigation.

## Editions

- Light
- Dark
- Vintage Gazette
- Editorial
- Midnight
- Swipe

## Swipe

The Art of Reading pairs Lora headings and DM Sans with warm ivory surfaces and blue-grey ink. Local ocean, pearlescent and watercolour artwork distinguishes collections and reading statistics. Home separates the featured index from the paginated Discover more deck. Category pages use the deck with their own pigment colours. Motion respects the reader's reduced-motion preference. Home uses a full-page aqua, lavender, coral and champagne wash. Regular stories rest on warm ivory with pigment confined to the edges on hover or keyboard focus. A sliding painted mark follows the active category, and dragging a deck card reveals the adjacent story underneath.

## Development sequence

Build functionality first using plain React components. Defer CSS, styling, animations and detailed UI work until explicitly requested.
