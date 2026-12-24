# NewsCanvas

*Your news. Your aesthetic. Your way.*

NewsCanvas is a personalized, image-free digital newspaper that brings together multi-source news summaries, customizable reading experiences and reading habit tracking in a single platform.

Designed with a focus on readability, personalization and distraction-free news consumption.

---

## Features

### News Discovery
- Consolidated news summaries from multiple sources
- Trending news and category-based browsing
- Direct access to original news sources
- Estimated reading time

### Personalized Reading Experience

Choose from six distinct reading themes.

| Theme | Experience |
|-------|------------|
| Light | Clean and minimal everyday reading |
| Dark | Comfortable low-light reading |
| Vintage Gazette | Traditional newspaper-inspired design |
| Editorial | Modern magazine-inspired layout |
| Midnight | Dark editorial reading experience |
| Swipe | Interactive, card-based news browsing |

User preferences are saved across sessions.

### Reading Activity
- Bookmark articles for later
- Like and revisit articles
- Track daily reading streaks
- Monitor longest reading streaks

### Authentication
- Email OTP authentication
- Google sign-in
- Session-based authentication
- Personalized user onboarding
- Protected routes

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, TypeScript, Vite, React Router |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | Better Auth |
| News API | CLSTR |
| Data Validation | Zod |

---

## Technical Highlights

- Full-stack TypeScript implementation
- Database-backed session management
- Third-party news API integration
- API response validation using Zod
- Request timeout and rate-limit handling
- Persistent user preferences
- Server-side API credential management
- Timezone-aware user onboarding

---

## News Categories

- Politics
- Business
- Technology
- Health
- Sports
- Culture
- International
- Crime

---

## Project Structure

    NewsCanvas/
    ├── frontend/       # React application
    ├── backend/        # Express server and database logic
    ├── PRODUCT.md      # Product requirements
    ├── PROGRESS.md     # Development progress
    └── README.md       # Project documentation

---

## News Integration

NewsCanvas integrates with the CLSTR API to retrieve consolidated
news summaries and related source articles.

The backend handles API communication, response validation,
request timeouts and rate limits while keeping API credentials
securely on the server.

---

## Project Documentation

- [Product Requirements](./PRODUCT.md)
- [Development Progress](./PROGRESS.md)

---

## Author

**Sangna Patel**

[GitHub](https://github.com/Sangna25)
