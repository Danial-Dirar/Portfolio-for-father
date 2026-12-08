# Dr Md. Iquebal Hossain — portfolio

A single-page portfolio for a civil engineer working on groundwater, managed aquifer recharge and
irrigation in the Barind Tract. Live at **https://iquebal-hossain.github.io**.

```
apps/web          Next.js 16 (static export), Tailwind 4, Lenis: the site, the CV and the /admin editor
packages/content  The content (src/content.json), its types and the rules it must pass (schema.ts)
apps/api          NestJS 12: the earlier server version of the admin; the site does not use it
```

## Run it

```bash
pnpm install
pnpm dev            # builds the content package, then the site on :3000
pnpm build          # static files in apps/web/out
```

## How the site is published

The site is plain files on GitHub Pages. `.github/workflows/pages.yml` builds it on every push to
`main` and publishes it about a minute later (repository Settings → Pages → Source: GitHub Actions).

Everything the site shows comes from `packages/content/src/content.json`. The build checks that
file against `packages/content/src/schema.ts`; if a change ever broke those rules, the build stops and
the live site keeps the last good version.

## Edit content: the admin

The site's owner edits everything at **https://iquebal-hossain.github.io/admin**: profile and About
text, contact details, key figures, career, publications, and photos (upload, replace, delete,
captions, and which part of a photo stays in view).

There is no server. The admin runs in the browser and saves by committing to this repository with a
GitHub key (a fine-grained personal access token):

- Make the key at https://github.com/settings/personal-access-tokens/new while signed in as
  `iquebal-hossain`: Repository access → only `iquebal-hossain.github.io`; Permissions → Contents:
  Read and write. The sign-in page shows the same steps.
- The key is kept only in that browser (`localStorage`) and sent only to api.github.com. Sign out
  removes it. To lock everyone out, delete the key on GitHub.
- **Editor password.** After signing in with the key once, set a password under *Password*. The key
  is then stored on the site locked with that password (`apps/web/public/editor-key.json`:
  PBKDF2-SHA256, 600,000 rounds, then AES-GCM), so any device can sign in with the password alone.
  The password is never stored. A new key (the old one ran out or was deleted) means signing in with
  the new key and saving the password again. Changing the password does not lock out the old one: the
  old `editor-key.json` stays in git history and still unlocks the same key. If a password leaks,
  delete the key on GitHub, make a new one, and set the password again.
- Each save is one commit (“Edit Profile in the site editor”, “Photos: …”) that rewrites
  `content.json` and adds any new photos. A save is refused if `content.json` changed on GitHub since
  the page was opened, so two devices never overwrite each other.
- Photos are resized in the browser to 2400 px and saved as JPEG without location or camera data, as
  `apps/web/public/photos/u-….jpg`. An uploaded photo that nothing uses any more is deleted in the next
  save; the original photos (without `u-`) are never deleted by the admin.
- To undo a save, revert its commit on GitHub (or restore an older `content.json`).

Because the admin commits to `main`, **pull before you push** from a local checkout.

Running `pnpm dev` locally and signing in at `localhost:3000/admin` edits the real site too.

## The CV

`/cv` shows the CV as a page with Print and Download PDF. The PDF is drawn in the browser
(`@react-pdf/renderer`, standard fonts) when the button is pressed. Both are built from the same
content as the site (`apps/web/src/lib/cv.ts`), so an edit shows up in the CV too. Personal details
such as date of birth, home address and referees are not part of the content and never appear.

## Checks

```bash
pnpm lint && pnpm typecheck
pnpm build
pnpm --filter api test:e2e   # the earlier server admin
```
