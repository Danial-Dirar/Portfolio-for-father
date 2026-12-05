# Dr Md. Iquebal Hossain — portfolio

A single-page portfolio for a water resources researcher (groundwater, managed aquifer recharge, Barind Tract).

```
apps/web          Next.js 16 (App Router, Cache Components), Tailwind 4, GSAP + ScrollTrigger, Lenis
apps/api          NestJS 12: profile, publications search, career, gallery, contact form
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

## Edit content

All text lives in `packages/content/src/`:

- `profile.ts` — headline, summary, links, Scholar metrics, the four recharge steps
- `publications.ts` — every paper; `featured: true` puts it in "Start with these"
- `career.ts` — BMDA roles, education, training, service
- `gallery.ts` — photo stories and captions (photos are in `apps/web/public/photos/`)

Run `pnpm --filter @iqh/content build` after editing (or just restart `pnpm dev`).

## Contact form

Messages are validated by the API and appended to `apps/api/data/messages.jsonl`.
Set `CONTACT_WEBHOOK_URL` to forward each one to an email relay or chat webhook.

## Checks

```bash
pnpm --filter api test:e2e   # API behaviour (search, filters, validation, honeypot)
pnpm lint && pnpm typecheck
pnpm build
```
