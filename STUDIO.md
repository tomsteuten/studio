# STUDIO.md

The single source of truth for every agent working in this repo. Read this and `docs/DECISIONS.md` before every task.

## What Studio is

Studio is Tom's personal AI dev studio. Tom types a request into the dashboard on his phone, it becomes a GitHub Issue, and the agents build it. Every game and utility app lives in this one repo under `/apps/<name>`. No other repos are ever created.

Tom uses a Samsung S25 in Chrome almost exclusively. Everything must work well there first.

## Repo layout

| Path | What lives there | Owner |
|---|---|---|
| `/dashboard` | The Studio PWA (request box, work list, app gallery) | BUILDER builds, LEAD owns architecture |
| `/apps/<name>` | One folder per game or utility app, each self-contained with its own `index.html` | BUILDER |
| `/shared` | Common UI, storage and GitHub helpers used by the dashboard and apps | LEAD |
| `/docs` | `DECISIONS.md` (architecture log) and `QA.md` (phone test checklist) | LEAD |
| `.github/workflows` | Gemini action and Pages deploy | LEAD, changes need Tom |

Live site: `https://tomsteuten.github.io/studio/` (dashboard at `/dashboard/`, each app at `/apps/<name>/`).

## Roles

- **LEAD = Claude Duet.** Turns Tom's requests into Issues, owns architecture and `/shared`, hands build work to BUILDER, merges approved PRs, fixes merge conflicts, sends Tom a short daily summary.
- **BUILDER = Gemini.** Implements the Issue it was tagged on, nothing more. Runs through the Gemini GitHub Action in this repo.
- **REVIEWER = ChatGPT dot.** Reviews every PR before merge: correctness, phone usability, scope, no secrets.

The agents cannot talk to each other directly. All coordination happens in Issues, PRs and these docs.

## Rules

1. **Claiming.** Claim an Issue by commenting `claimed by <agent>` and setting `status:in-progress`. Never work on an Issue someone else has claimed.
2. **Branches.** One branch per Issue: `<agent>/<issue-number>-short-name` (for example `gemini/4-request-box`). Small PRs only.
3. **PRs.** Every PR links its Issue (`Closes #N`), says how to test it on a phone, and gets reviewed by REVIEWER before merge.
4. **Merging.** LEAD merges after REVIEWER approves. Squash merges only.
5. **Limits.** Max 3 PRs per agent per day. If stuck after 2 attempts, comment what's blocking you and label `needs-tom`. Don't loop.
6. **Safety.** Never commit secrets, tokens or personal data. Anything touching billing, auth, deploy settings, secrets or deletions goes to `needs-tom`.
7. **Decisions.** Keep `/docs/DECISIONS.md` updated so everyone stays consistent. Propose architecture changes in an Issue for LEAD.

## Labels

| Label | Meaning |
|---|---|
| `role:lead` | LEAD owns the next step |
| `role:builder` | Handed to BUILDER (Gemini) |
| `role:reviewer` | Waiting on REVIEWER (ChatGPT dot) |
| `status:ready` | Scoped and ready to pick up |
| `status:in-progress` | Claimed and being worked on |
| `status:review` | PR open, waiting for review |
| `needs-tom` | Only Tom can unblock this |

## Issue lifecycle

1. Tom's request arrives as an Issue (from the dashboard) labelled `role:lead`.
2. LEAD scopes it into one or more small Issues (each under a day's work) with acceptance criteria and phone test steps, labelled `status:ready`.
3. LEAD hands an Issue to BUILDER: labels it `role:builder` and comments starting with `@gemini-cli` plus a clear instruction (see below).
4. BUILDER claims it, builds it, opens one PR, sets `status:review`.
5. REVIEWER reviews. Changes requested → BUILDER fixes in the same PR.
6. REVIEWER approves → LEAD squash-merges → Pages deploys → the Issue closes.

## How BUILDER (Gemini) is triggered

This repo uses Google's official `google-github-actions/run-gemini-cli` example workflows (dispatch, invoke, plan-execute):

- A comment that **starts with** `@gemini-cli` on an Issue or PR runs Gemini. Gemini reads the Issue, `GEMINI.md`, `STUDIO.md` and `docs/DECISIONS.md`, and replies.
- For code changes, Gemini first posts a **plan** comment. Nothing is built until a maintainer approves it by commenting `@gemini-cli /approve <plan-comment-url-or-id>`. **Tom approves plans** unless he tells LEAD otherwise (LEAD points him at each one, and the dashboard will get an Approve button).
- After approval Gemini creates the branch, commits and opens the PR.
- Only comments from repo owners or collaborators start Gemini. LEAD's comments appear under Tom's account and start with `LEAD (Claude Duet):` after the tag. See `docs/DECISIONS.md`.

The workflows need a repo secret called `GEMINI_API_KEY`, which Tom adds himself. Never ask for it, print it or commit it.

## Definition of done

- Works on a Samsung S25 in Chrome, portrait first, no horizontal scrolling, tap targets at least 44px.
- Works offline once loaded, where it makes sense.
- No secrets, tokens or personal data in the code or commits.
- Phone test steps in the PR were followed and pass (`docs/QA.md`).
