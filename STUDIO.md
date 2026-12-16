# STUDIO.md

The single source of truth for every agent working in this repo. Read this and `docs/DECISIONS.md` before every task. BUILDER's brief is `CLAUDE.md`.

## What Studio is

Studio is Tom's personal AI dev studio. Tom asks Claude Duet for what he wants built, Claude Duet turns it into a GitHub Issue, and the agents build it. The dashboard is a home screen gallery of his live apps. Every game and utility app lives in this one repo under `/apps/<name>`. No other repos are ever created.

Tom uses a Samsung S25 in Chrome almost exclusively. Everything must work well there first.

## Repo layout

| Path | What lives there | Owner |
|---|---|---|
| `/dashboard` | The Studio PWA: a gallery of the live apps | BUILDER builds, LEAD owns architecture |
| `/apps/<name>` | One folder per game or utility app, each self-contained with its own `index.html` and `app.json` | BUILDER |
| `/apps/index.json` | The list of app folders the gallery shows. Every new app adds its folder name here | BUILDER |
| `/shared` | Common UI, storage and GitHub helpers used by the dashboard and apps | LEAD |
| `/docs` | `DECISIONS.md` (architecture log) and `QA.md` (phone test checklist) | LEAD |
| `.github/workflows` | Pages deploy | LEAD, changes need Tom |

Live site: `https://tomsteuten.github.io/studio/` (dashboard at `/dashboard/`, each app at `/apps/<name>/`).

## Roles

- **LEAD = Claude Duet.** Turns Tom's requests into Issues, owns architecture and `/shared`, hands build work to BUILDER, merges approved PRs, fixes merge conflicts, sends Tom a short daily summary.
- **BUILDER = Claude Code.** Implements the Issue it was handed, nothing more. Brief: `CLAUDE.md`.
- **REVIEWER = ChatGPT dot.** Reviews every PR before merge: correctness, phone usability, scope, no secrets.

The agents cannot talk to each other directly. All coordination happens in Issues, PRs and these docs.

LEAD and BUILDER both work through Tom's GitHub account, so their comments, commits and PRs show as `tomsteuten`. Each agent starts its comments with its role name (`LEAD (Claude Duet):` or `BUILDER (Claude Code):`) and PR titles stay tied to an Issue number, so it's always clear who did what.

## Rules

1. **Claiming.** Claim an Issue by commenting `claimed by <agent>` and setting `status:in-progress`. Never work on an Issue someone else has claimed.
2. **Branches.** One branch per Issue: `<agent>/<issue-number>-short-name` (for example `claude/12-job-log`). Small PRs only.
3. **PRs.** Every PR links its Issue (`Closes #N`), says how to test it on a phone, and gets reviewed by REVIEWER before merge.
4. **Merging.** LEAD merges after REVIEWER approves. Squash merges only.
5. **Limits.** Max 3 PRs per agent per day. If stuck after 2 attempts, comment what's blocking you and label `needs-tom`. Don't loop.
6. **Safety.** Never commit secrets, tokens or personal data. Anything touching billing, auth, deploy settings, secrets or deletions goes to `needs-tom`.
7. **Decisions.** Keep `/docs/DECISIONS.md` updated so everyone stays consistent. Propose architecture changes in an Issue for LEAD.

## Labels

| Label | Meaning |
|---|---|
| `role:lead` | LEAD owns the next step |
| `role:builder` | Handed to BUILDER (Claude Code) |
| `role:reviewer` | Waiting on REVIEWER (ChatGPT dot) |
| `status:ready` | Scoped and ready to pick up |
| `status:in-progress` | Claimed and being worked on |
| `status:review` | PR open, waiting for review |
| `needs-tom` | Only Tom can unblock this |

## Issue lifecycle

1. Tom asks Claude Duet for something, and LEAD writes it up as an Issue labelled `role:lead`.
2. LEAD scopes it into one or more small Issues (each under a day's work) with acceptance criteria and phone test steps, labelled `status:ready`.
3. LEAD hands an Issue to BUILDER: labels it `role:builder` and starts a Claude Code session on it with a clear instruction (see below).
4. BUILDER claims it, builds it, opens one PR, sets `status:review` and `role:reviewer`.
5. REVIEWER reviews. Changes requested → BUILDER fixes in the same PR.
6. REVIEWER approves → LEAD squash-merges → Pages deploys → the Issue closes.

## How BUILDER (Claude Code) is started

There is no GitHub Action and no API key. LEAD (Claude Duet, in Tom's Claude app) starts a Claude Code session for each Issue labelled `role:builder`, pointing it at the Issue and `CLAUDE.md`. Tom can also ask for a build himself in the Claude app. BUILDER works through Tom's existing Claude GitHub access.

## Definition of done

- Works on a Samsung S25 in Chrome, portrait first, no horizontal scrolling, tap targets at least 44px.
- Works offline once loaded, where it makes sense.
- No secrets, tokens or personal data in the code or commits.
- Phone test steps in the PR were followed and pass (`docs/QA.md`).
