# /apps

One folder per game or utility app: `/apps/<name>/index.html`, plus an optional `app.json` (see `docs/DECISIONS.md`, D2). Each app is self-contained and reuses `/shared` where it can.

Add every new app's folder name to `apps/index.json` so it shows in the dashboard gallery (D8). `apps/hello` is a tiny sample to copy.
