# DECISIONS.md

Architecture decisions for Studio. Newest at the bottom. LEAD keeps this current; propose changes in an Issue.

## D1. One repo, static site, no build step (2026-12-15)
Everything is plain HTML, CSS and vanilla JS (ES modules), served as-is by GitHub Pages. No bundler, no npm install, no framework. Revisit only if something is clearly worth it, via an Issue for LEAD.

## D2. Layout and URLs (2026-12-15)
- `/` redirects to `/dashboard/`.
- `/dashboard/` is the Studio PWA.
- `/apps/<name>/index.html` is each app. Folder names are lowercase-kebab (`space-game`, `job-log`).
- Each app has an optional `/apps/<name>/app.json`: `{ "title": "...", "emoji": "🚀", "description": "...", "kind": "game" | "utility" }`. The gallery uses it; if it's missing, the folder name is shown.
- Live base URL: `https://tomsteuten.github.io/studio/`. Always use **relative** paths inside the site so it works under `/studio/`.

## D3. /shared (2026-12-15)
Owned by LEAD. Import with relative ES module paths, for example `import { createIssue } from '../shared/github.js'` from the dashboard or `'../../shared/storage.js'` from an app.
- `shared/ui.css`: base mobile styles, colour tokens (light and dark), buttons, cards, inputs, bottom nav.
- `shared/storage.js`: namespaced `localStorage` helpers (`load`, `save`, `remove`).
- `shared/github.js`: thin GitHub REST wrapper using the token saved on the device (`getToken`, `setToken`, `whoAmI`, `createIssue`, `listIssues`, `listPulls`, `listAppFolders`, `addComment`).
BUILDER must reuse these rather than duplicate them. If something is missing, open an Issue for LEAD.

## D4. GitHub token for the dashboard (2026-12-15)
The dashboard talks to the GitHub API with a **fine-grained personal access token scoped to this repo only** (Issues: read and write, Pull requests: read, Contents: read, Metadata: read). Tom pastes it into the dashboard's Settings screen; it is stored in `localStorage` on his phone under `studio:token` and never committed, logged or sent anywhere except `api.github.com`.

## D5. PWA and offline (2026-12-15)
- `dashboard/manifest.webmanifest` + `dashboard/sw.js`, scope `./` (the dashboard folder).
- Service worker: cache-first for the app shell and `/shared` files, network-first for `api.github.com` with the last good response cached so lists still show offline. Bump the cache version on every change to cached files.
- Show a small "Offline, showing saved data" banner when offline.

## D6. Gemini workflows (2026-12-15)
Copied from Google's official `run-gemini-cli` examples (`gemini-dispatch`, `gemini-invoke`, `gemini-plan-execute`), with two changes:
1. The automatic PR review and issue triage jobs are removed, because ChatGPT dot is REVIEWER and LEAD owns labels and triage.
2. Nothing else changed. LEAD's GitHub actions show under Tom's account, so LEAD's `@gemini-cli` comments trigger Gemini like Tom's. LEAD starts those comments with `@gemini-cli LEAD (Claude Duet):` so it's clear who wrote them. Plan approval (`/approve`) stays with Tom unless he tells LEAD otherwise.
Auth is a Gemini API key in the `GEMINI_API_KEY` repo secret, added by Tom.

## D7. Deploy (2026-12-15)
`.github/workflows/pages.yml` deploys the whole repo to GitHub Pages on every push to `main`, using the official `actions/upload-pages-artifact` and `actions/deploy-pages`. Pages source must be set to "GitHub Actions".
