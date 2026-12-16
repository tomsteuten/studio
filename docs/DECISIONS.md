# DECISIONS.md

Architecture decisions for Studio. Newest at the bottom. LEAD keeps this current; propose changes in an Issue.

## D1. One repo, static site, no build step (2026-12-15)
Everything is plain HTML, CSS and vanilla JS (ES modules), served as-is by GitHub Pages. No bundler, no npm install, no framework. Revisit only if something is clearly worth it, via an Issue for LEAD.

## D2. Layout and URLs (2026-12-15)
- `/` redirects to `/dashboard/`.
- `/dashboard/` is the Studio PWA.
- `/apps/<name>/index.html` is each app. Folder names are lowercase-kebab (`space-game`, `job-log`).
- `/apps/index.json` lists the app folders the gallery shows: `{ "apps": ["hello", "space-game"] }`. Every new app adds its folder name there (D8).
- Each app has an optional `/apps/<name>/app.json`: `{ "title": "...", "emoji": "🚀", "description": "...", "kind": "game" | "utility" }`. The gallery uses it; if it's missing, the folder name is shown.
- Live base URL: `https://tomsteuten.github.io/studio/`. Always use **relative** paths inside the site so it works under `/studio/`.

## D3. /shared (2026-12-15)
Owned by LEAD. Import with relative ES module paths, for example `import { createIssue } from '../shared/github.js'` from the dashboard or `'../../shared/storage.js'` from an app.
- `shared/ui.css`: base mobile styles, colour tokens (light and dark), buttons, cards, inputs, bottom nav.
- `shared/storage.js`: namespaced `localStorage` helpers (`load`, `save`, `remove`).
- `shared/github.js`: thin GitHub REST wrapper using the token saved on the device (`getToken`, `setToken`, `whoAmI`, `createIssue`, `listIssues`, `listPulls`, `listAppFolders`, `addComment`).
BUILDER must reuse these rather than duplicate them. If something is missing, open an Issue for LEAD.

## D4. GitHub token for the dashboard (2026-12-15, superseded by D8)
No longer used: the dashboard no longer talks to the GitHub API. Kept for history.
The dashboard talks to the GitHub API with a **fine-grained personal access token scoped to this repo only** (Issues: read and write, Pull requests: read, Contents: read, Metadata: read). Tom pastes it into the dashboard's Settings screen; it is stored in `localStorage` on his phone under `studio:token` and never committed, logged or sent anywhere except `api.github.com`.

## D5. PWA and offline (2026-12-15)
- `dashboard/manifest.webmanifest` + `dashboard/sw.js`, scope `./` (the dashboard folder).
- Service worker: cache-first for the app shell and `/shared` files only. Bump the cache version on every change to cached files. It only deletes caches named `studio-*`, because other apps share the `tomsteuten.github.io` origin.
- The service worker never caches GitHub API responses (REVIEWER, PR #10). Screens that need offline data keep a small snapshot in `shared/storage.js`, tagged with the repo and the token's account, and clear it when the token is removed or changed.
- Show a small "Offline, showing saved data" banner when offline.

## D6. BUILDER is Claude Code, no Gemini action (2026-12-16)
Tom doesn't want to need a Gemini API key, so BUILDER is Claude Code instead of Gemini. The Gemini workflows and GEMINI.md were removed; BUILDER's brief is `CLAUDE.md` (same rules, branch `claude/<issue-number>-short-name`). LEAD starts Claude Code sessions for `role:builder` Issues from Tom's Claude app; nothing runs in GitHub Actions apart from the Pages deploy. LEAD still only merges after REVIEWER (ChatGPT dot) approves.

## D7. Deploy (2026-12-15)
`.github/workflows/pages.yml` deploys the whole repo to GitHub Pages on every push to `main`, using the official `actions/upload-pages-artifact` and `actions/deploy-pages`. Pages source must be set to "GitHub Actions".

## D8. The dashboard is just the app gallery (2026-12-16)
Tom chose to cut the dashboard down to a home screen gallery of his live apps. The request box, Work list and Settings (token) screens were dropped (#5, #6, #7 and PR #11 closed): Tom asks Claude Duet for new work, LEAD turns it into Issues, and Issues and PRs are followed in the GitHub app.
- The dashboard needs no GitHub token and makes no GitHub API calls. It reads `../apps/index.json` and each `../apps/<name>/app.json` from the site itself.
- Every app adds its folder name to `apps/index.json` in the same PR that adds the app.
- The service worker fetches `/apps/` JSON network-first and keeps the last copy in a `studio-data-*` cache, so the gallery works offline and new apps show up as soon as they deploy.
- `shared/github.js` stays for later use but the dashboard doesn't import it.
