# AGENTS.md

## Project Overview

Site of the Sociedad Amigos de la Astronomía de Dolores (SAAD): a one-page public site (sections `inicio`, `eventos`, `quienes-somos`, `linea-de-tiempo`, `autoridades`, `proyectos`, `galeria`, `contacto`) plus an admin panel at `/admin` to edit all its content. Single-app repo with the same stack as detoke: Vite + React 19 frontend, Express 4 backend (SQLite by default, Postgres with `DATABASE_URL`). It replaces the earlier Next.js version (the parent folder), which it ports feature by feature.

## Language Rule

Code is in English: file names, variables, types, columns, API routes, JSON keys and logs. Code comments and commit messages are in Spanish. Everything the user sees is in Spanish: screens, toasts and API error messages. Web URLs of the panel (`/admin/eventos`, `/admin/sitio`, …) and the section anchors are user-visible and stay in Spanish.

## Commands

- `npm run dev` — dev server (`tsx watch server.ts`, port from `PORT`, Vite middleware mode)
- `npm run build` — Vite production build to `dist/`
- `npm start` — production server (`NODE_ENV=production`, serves `dist/`)
- `npm run lint` — **typecheck only** (`tsc --noEmit`)
- `npm test` — API tests (vitest + supertest, temporary SQLite)
- `npm run db:seed` — **wipes the database** and loads the initial content with the `admin` user (password `admin` in development, `ADMIN_PASSWORD` in production, where it is required). A database without the settings row is also seeded on startup (`seedIfEmpty`).

Run `npm run lint` and `npm test` before any commit.

## Architecture

```
server.ts           → Express entry point (API + Vite middleware in dev, dist/ in production) + Socket.IO
server/config.ts    → The only place that reads process.env
server/db.ts        → Sequelize init, initDb({ reset? })
server/app.ts       → createApp(): security headers, compression, cors, json, morgan (API only), /api routes, errors
server/models/      → User, SiteSettings (single row id = 1), Event, Period, HistoryEntry, Authority, Project, Link, SocialLink
server/routes/      → content (public), auth, admin
server/middleware/  → requireAuth (JWT Bearer), errorHandler (asyncHandler, HttpError), rateLimit, security
server/services/    → content (reads + serializers), media (image uploads), realtime (Socket.IO), seed, response (ok helper)
server/seed-media/  → initial gallery photos (WebP, full and .thumb), loaded by the seed
shared/             → types.ts, schemas.ts (zod), entities.ts (panel lists and form fields), navigation.ts, realtime.ts
src/                → React SPA (react-router v7): pages/, pages/admin/, layouts/, components/, context/
src/router.tsx      → Data router (createBrowserRouter): all routes; the public site loads its content with a route loader
src/api.ts          → Fetch client; unwraps { success, data } and throws ApiError (with per-field errors)
src/components/ui/  → shadcn/ui, style base-nova on @base-ui/react (`render` prop instead of `asChild`, `cn` package)
```

**Key patterns:**
- Public navigation uses React Router's data APIs, not manual fetching or scrolling. The "site" route loads `/content` once (`siteContentLoader`, `shouldRevalidateSiteContent`) for the home page, `/proyectos/:slug` and `/galeria`; pages read it with `useSiteContent()`. `PublicLayout` re-runs it with `useRevalidator()` when the panel saves (`content:changed`). `<ScrollRestoration />` in `RootLayout` scrolls to the top or to the `#anchor` on new pages and restores the exact position on back/forward. Internal links are always `<Link>`; "← Proyectos" is `navigate(-1)` when there is history. There is no global CSS smooth scroll (it would animate the restoration); only header links on the home page request a smooth scroll.
- API responses are always `{ success, data }` or `{ success: false, error, fields? }`. A `ZodError` becomes 400 with `fields` (first message per field), which `EntityForm` shows under each input.
- Express 4 does not catch async errors: wrap every async handler in `asyncHandler`, and throw `HttpError` (optionally with `fields`) or let zod throw.
- API routes: `GET /api/content` (public, the whole site in one response), `/api/auth` (`login`, `me`, `logout`), `/api/admin` (`overview`, `settings`, `contact`, `entities/:kind[/:id[/move]]`, `users[/:id]`), `/api/health`.
- Editable lists are generic: `shared/entities.ts` defines the kinds (`events`, `periods`, `history`, `authorities`, `projects`, `links`, `socials`), their fields and texts; `shared/schemas.ts` their validation; `server/services/content.ts` their models, order and public fields. A new field goes in the model, the schema, the serializer and the field list.
- Events are ordered by date with undated ones (to be confirmed) last; the other lists by `sortOrder`, renumbered on every move.
- The site structure follows the content document the SAAD sent (14/12/2026); its text is the initial content in `server/services/initialContent.ts`. Sections, in order: inicio, eventos, quienes-somos (intro, origins, `periods`, `history` grouped by year), autoridades (grouped by `group`), proyectos (cards plus `links` grouped by `group`), galeria (the six newest photos; all of them at `/galeria`), contacto.
- Grouping (history by year, authorities and links by group) is by consecutive rows in panel order, see `src/lib/group.ts`.
- Long texts (history descriptions, project bodies) are Markdown, rendered by `src/components/markdown.tsx` (react-markdown, no raw HTML). A project with a body gets its own page at `/proyectos/:slug`; the server fills and dedupes the slug (`uniqueProjectSlug`).
- Every row but links and socials has `pending`: the site shows "Contenido pendiente" and the panel counts it. Contact is pending while no contact data exists.
- Sessions: JWT (7 days, renewed by every `GET /api/auth/me`) in `localStorage` (`saad.token`), with `User.tokenVersion` in the payload. Signing out calls `POST /api/auth/logout`, which bumps `tokenVersion` (ends that user's sessions everywhere). Users are edited from the Usuarios list (`PUT /api/admin/users/:id`, no separate password page). A new password bumps `tokenVersion`, so that user's sessions end. Creating a user or changing any password (yours or another's) requires the editor's own password (`currentPassword`); changing your own returns your new token. Sign-in attempts are counted on arrival (successes are given back) per IP, per username and IP, and per username (`server/middleware/rateLimit.ts`). Security events go to the log as one JSON line each (`server/services/securityLog.ts`).
- Uploads: the global JSON parser (100 kB) skips `POST /api/admin/media`; that route reads up to 8 MB only after `requireAuth`, with a per-user hourly limit.
- Realtime: every panel write calls `emitContentChanged()`; `useContentChanges()` (src/socket.ts) reloads the data on open pages, the public site and the panel (badges and lists), and again after a reconnection.
- Theme: `ThemeContext` (`saad.theme`), applied before the first paint by the inline script of `index.html`; without a saved choice it follows the system. The CSP hashes that script in production.
- Fonts ship with the site (Fontsource): Cinzel for titles (`font-display`), Source Serif 4 for the public texts (`font-serif`), Geist for the interface (`font-sans`).
- Deploy: Render (`render.yaml`). Production requires `DATABASE_URL` (or an explicit `DATABASE_PATH`) and `JWT_SECRET`, plus `ADMIN_PASSWORD` when the database is empty. `DATABASE_SSL=true` always verifies the certificate (`DATABASE_SSL_CA` for a private CA).

## UI Conventions

- Everything clickable shows the hand cursor (`src/index.css`, `@layer base`).
- The hero is always nocturnal regardless of the color mode. `src/components/southern-sky.tsx` is provisional until the approved design arrives.
- Gallery photos are stored in the database (`media` table: reduced image + thumbnail as BLOBs), because Render's disk is not persistent. The panel resizes each photo in the browser (canvas, WebP or JPEG, 1600 px and 800 px) and posts it as base64 to `POST /api/admin/media` (the only route with an 8 MB body limit); the server checks the JPEG/WebP signature and needs no image library. Images are public at `/api/media/:id` and `/api/media/:id/thumb` with an immutable one-year cache: replacing a photo creates a new id. Images no photo uses are removed on gallery changes once they are an hour old (`removeUnusedMedia`). A database created before the gallery gets the initial photos once (`site_settings.gallery_seeded`).
