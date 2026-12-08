# Dr Md. Iquebal Hossain — portfolio

A single-page portfolio for a water resources researcher (groundwater, managed aquifer recharge, Barind Tract).

```
apps/web          Next.js 16 (App Router, Cache Components), Tailwind 4, Lenis; the site and its /admin editor
apps/api          NestJS 12: content store, admin sign-in and photo uploads, publications search, contact form
packages/content  Typed content shared by both apps (CV data, publications, photo captions)
```

## Run it

```bash
pnpm install
pnpm dev            # builds the content package, then web on :3000 and API on :4000
```

Copy `apps/web/.env.example` and `apps/api/.env.example` to `.env` to change ports or URLs.

The web app reads everything through the API (`API_URL`). If the API is down, it falls back to
`packages/content` directly, so the page still builds and renders; the publication search then
filters in the browser and says so.

## Edit content: the admin

The site's owner edits everything at **`/admin`**: profile and About text, key figures, career,
publications, and photos (upload, replace, delete, captions, and which part of a photo stays in view).

Set the password once on the server (it is never stored in plain text):

```bash
pnpm --filter api admin:password   # asks for it; writes ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET to apps/api/.env
```

Restart the API afterwards. Sessions last 12 hours; changing the password signs everyone out.
Five wrong passwords in a minute lock that visitor out for the rest of the minute.

How it is stored, all under `apps/api/data/` (keep it on persistent disk and back it up):

- `content.json`: what the site shows. On first run it is copied from `packages/content/src/`.
  After that the admin is the source of truth; edits to `packages/content` only matter for a fresh install
  (delete `content.json` to re-seed from the package).
- `history/`: the version before each save, newest 50 kept. To undo a bad save, stop the API, copy one
  of these over `content.json` (it has the same shape), and start it again.
- `uploads/`: uploaded photos, resized to 2400 px and stripped of location and camera data. Files no
  longer used by any photo are deleted after each save.

Saving in the admin refreshes the public page at once (cache tag `content`).

## Contact form

Messages are validated by the API and appended to `apps/api/data/messages.jsonl`.
Set `CONTACT_WEBHOOK_URL` to forward each one to an email relay or chat webhook.

## Checks

```bash
pnpm --filter api test:e2e   # API behaviour (search, filters, validation, honeypot)
pnpm lint && pnpm typecheck
pnpm build
```
