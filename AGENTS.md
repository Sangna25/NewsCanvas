# NewsCanvas engineering guide

## Workflow

- Read [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md) and [PROGRESS.md](PROGRESS.md) for scope, design decisions and current status.
- Inspect the workspace and preserve existing work. Implement only the requested functionality, one module at a time. The user chooses the order and next task.
- Handle routine coding decisions independently. Present significant architectural decisions for user approval before implementation.
- Use strict TypeScript and consistent naming and folder conventions. Favor simple, secure, efficient and maintainable code. Prefer established libraries and avoid unnecessary dependencies and abstractions.
- Use plain functional React components until UI work is explicitly requested. Defer CSS, styling and animations.
- Verify manually at this stage. Do not install automated testing frameworks or write automated test suites.
- After implementation, briefly explain what changed, how it works, key decisions or unfamiliar concepts and manual verification steps.
- Update relevant context files after significant milestones or confirmed decisions. Do not commit, push or deploy without explicit instruction.

## Approved stack and architecture

- Frontend uses React, TypeScript, Vite and TanStack Query. Reserve Motion for the UI phase.
- Backend uses Node.js, Express, TypeScript, PostgreSQL, Prisma, Zod, Better Auth and Nodemailer.
- Use a modular monolith with REST APIs and scheduled background processing. Cache in the database within provider terms. Introduce Redis only with justification and approval. Avoid unnecessary microservices.

## CLSTR integration

[Developer documentation](https://clstr.news/developers) · Base URL `https://api.clstr.news/v1`

Relevant GET endpoints are `/situations`, `/situations/{id}`, `/search` and `/clusters/{id}`.

- Cluster fields include `id`, `slug`, `title`, `summary`, `summary_full`, `keywords`, `category`, `countries`, `significance_score`, `published_at`, `updated_at`, `articles`, `articles_total`, `articles_truncated` and `situation`.
- Each source article includes `source_host`, `url`, `title` and `published_at`. Follow the content requirements in PRODUCT.md.
- Budget against the reported free-tier limits of 100 API requests per day and 10 searches per day. Track both limits, account for retries and reuse cached data where permitted.
- Schedule synchronization, prevent overlapping runs, avoid duplicate clusters and update existing articles. Validate external responses with Zod, set request timeouts, bound retries and handle provider failures gracefully.

## Backend and security

- Use Better Auth database sessions and HTTP-only cookies. Do not implement custom JWTs, refresh tokens or password login.
- Use the official Prisma adapter with serial IDs, email OTP via SMTP and verified Google OAuth. Keep the auth handler before JSON parsing. Never log codes, tokens or secrets.
- Protect user-specific routes with requireAuth and enforce resource ownership. Check username completion where required. Keep the username field server-controlled.
- Manage secrets through environment variables. Never expose credentials in client code, logs or responses, or commit secrets.
- Centralize error handling, rate-limit requests, index database queries appropriately and paginate collections.
- Track active reading time, exclude inactive browser tabs, prevent duplicate activity submissions and calculate streaks using the reader's time zone.
