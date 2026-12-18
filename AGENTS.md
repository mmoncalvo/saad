# AGENTS.md

## Project Overview

Site of the Sociedad Amigos de la Astronomía de Dolores (SAAD): a one-page public site (sections `inicio`, `eventos`, `quienes-somos`, `proyectos`, `autoridades`, `contacto`) plus an admin panel at `/admin` to edit all its content. Single-app repo with the same stack as detoke: Vite + React 19 frontend, Express 4 backend (SQLite by default, Postgres with `DATABASE_URL`). It replaces the earlier Next.js version (the parent folder), which it ports feature by feature.

## Language Rule

Code is in English: file names, variables, types, columns, API routes, JSON keys and logs. Code comments and commit messages are in Spanish. Everything the user sees is in Spanish: screens, toasts and API error messages. Web URLs of the panel (`/admin/eventos`, `/admin/sitio`, …) and the section anchors are user-visible and stay in Spanish.

## Commands

- `npm run dev` — dev server (`tsx watch server.ts`, port from `PORT`, Vite middleware mode)
- `npm run build` — Vite production build to `dist/`
- `npm start` — production server (`NODE_ENV=production`, serves `dist/`)
- `npm run lint` — **typecheck only** (`tsc --noEmit`)
- `npm test` — API tests (vitest + supertest, temporary SQLite)
- `npm run db:seed` — **wipes the database** and loads the initial content with the `admin` / `admin` user. A database without the settings row is also seeded on startup (`seedIfEmpty`).

Run `npm run lint` and `npm test` before any commit.

## Architecture

```
server.ts           → Express entry point (API + Vite middleware in dev, dist/ in production) + Socket.IO
server/config.ts    → The only place that reads process.env
server/db.ts        → Sequelize init, initDb({ reset? })
server/app.ts       → createApp(): security headers, compression, cors, json, morgan (API only), /api routes, errors
server/models/      → User, SiteSettings (single row id = 1), Event, HistoryEntry, Project, Authority, SocialLink
server/routes/      → content (public), auth, admin
server/middleware/  → requireAuth (JWT Bearer), errorHandler (asyncHandler, HttpError), rateLimit, security
server/services/    → content (reads + serializers), realtime (Socket.IO), seed, response (ok helper)
shared/             → types.ts, schemas.ts (zod), entities.ts (panel lists and form fields), navigation.ts, realtime.ts
src/                → React SPA (react-router v7): pages/, pages/admin/, layouts/, components/, context/
src/api.ts          → Fetch client; unwraps { success, data } and throws ApiError (with per-field errors)
src/components/ui/  → shadcn/ui, style base-nova on @base-ui/react (`render` prop instead of `asChild`, `cn` package)
```

**Key patterns:**
- API responses are always `{ success, data }` or `{ success: false, error, fields? }`. A `ZodError` becomes 400 with `fields` (first message per field), which `EntityForm` shows under each input.
- Express 4 does not catch async errors: wrap every async handler in `asyncHandler`, and throw `HttpError` (optionally with `fields`) or let zod throw.
- API routes: `GET /api/content` (public, the whole site in one response), `/api/auth` (`login`, `me`, `me/password`), `/api/admin` (`overview`, `settings`, `contact`, `entities/:kind[/:id[/move]]`, `users`), `/api/health`.
- Editable lists are generic: `shared/entities.ts` defines the kinds (`events`, `history`, `projects`, `authorities`, `socials`), their fields and texts; `shared/schemas.ts` their validation; `server/services/content.ts` their models, order and public fields. A new field goes in the model, the schema, the serializer and the field list.
- Events are ordered by date with undated ones (to be confirmed) last; the other lists by `sortOrder`, renumbered on every move.
- Every row but socials has `pending`: the site shows "Contenido pendiente" and the panel counts it. Contact is pending while no contact data exists.
- Sessions: JWT (30 days) in `localStorage` (`saad.token`), with `User.tokenVersion` in the payload. Changing the password bumps it, so other sessions end and the response carries the new token. Sign-in failures are limited per IP and per username.
- Realtime: every panel write calls `emitContentChanged()`; `useContentChanges()` (src/socket.ts) reloads the data on open pages, the public site and the panel (badges and lists), and again after a reconnection.
- Theme: `ThemeContext` (`saad.theme`), applied before the first paint by the inline script of `index.html`; without a saved choice it follows the system. The CSP hashes that script in production.
- Fonts ship with the site (Fontsource): Cinzel for titles (`font-display`), Source Serif 4 for the public texts (`font-serif`), Geist for the interface (`font-sans`).
- Deploy: Render (`render.yaml`). Production requires `DATABASE_URL` (or an explicit `DATABASE_PATH`) and `JWT_SECRET`.

## UI Conventions

- Everything clickable shows the hand cursor (`src/index.css`, `@layer base`).
- The hero is always nocturnal regardless of the color mode. `src/components/southern-sky.tsx` is provisional until the approved design arrives.
