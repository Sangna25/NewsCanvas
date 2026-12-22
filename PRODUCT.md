# NewsCanvas

*Your news. Your aesthetic. Your way.*

NewsCanvas is a personalized digital newspaper that presents concise, multi-source news summaries in customizable editorial layouts. It aims to reduce repetitive coverage, remove unnecessary detail, encourage regular reading and make news visually engaging.

## Approved V1 scope

- Readers sign in with an emailed six-digit code or Google. First sign-in creates an account. Verified matching emails can share one account. Readers choose a unique username before entering the homepage. Signing out invalidates the current database session.
- Readers can browse a news feed, filter by category and discover trending news using CLSTR's relevance ranking.
- Categories are Politics, Business, Technology, Health, Sports, Culture, International and Crime.
- Readers can like or unlike articles, add or remove bookmarks and retain their theme preference across sessions.
- Reading statistics show the current daily streak, longest streak and total active reading time.

## Content requirements

Each CLSTR cluster represents one NewsCanvas article. Use `summary` for feed previews and `summary_full` for the reading page. Clearly identify AI-generated summaries and preserve original publisher links so readers can consult the sources.

Access must stay within provider terms and quotas. See [AGENTS.md](AGENTS.md) for integration requirements and [DESIGN.md](DESIGN.md) for the reading experience.

## Outside V1

- In-house AI summarization, separate AI APIs and republication of full original articles
- Custom trending algorithms and personalized recommendations
- Images and external image APIs
- Comments, social networking, Share and Not Interested buttons
- Category-specific streaks and independent reading modes
