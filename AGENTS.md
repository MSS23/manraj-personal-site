# Agent runbook — manraj-personal-site

How to change this site. For humans, start with `README.md`.

Read before deciding things: `docs/PRODUCT.md`, `docs/DESIGN.md` (with `design.md`), `docs/SECURITY.md`.
To prove a change works, use the `verify` skill (`.claude/skills/verify/SKILL.md`).

## Branching

- One short-lived branch per piece of work, cut from `origin/dev`.
- Squash-merge into `dev`, then delete the branch remotely and locally. Never merge a feature branch straight into `main`.
- The notes sync commits straight to `main`. Before promoting `dev` to production, merge `origin/main` into `dev` so those notes are included.
- Squash merges do not record the feature commits as ancestors, so a leftover branch can look like it still has unique work. Check with `git cherry` / patch-ids before treating it as unmerged.
- Do not create new worktrees, clones or copies on the Windows C: drive. Delete temp build output (`.next` and similar) when you are done.

## Checks

Run the local gate (below) before merging. `npm run ci:local` is the same suite without the browser smoke.

Paste the result in the PR or the squash commit message. `npm test` covers `cleanText` / `cleanGuide` and the publish gate (`draftReason`, titles, related notes, reading time).

The GitHub Actions workflow runs the `ci:local` steps and only starts by hand (`workflow_dispatch`).

## Local gate

```bash
npm run check   # typecheck, lint, test, build, then a Playwright smoke
```

- The smoke (`scripts/smoke.mjs`) serves the production build and opens `/`, `/portfolio`, `/notes`, `/guides` and one note at 1280 and 390 px. Screenshots go to `gate-artifacts/screenshots/` (gitignored). It blocks browser requests to every other host and needs no env vars.
- It takes the PC-wide heavy lock through `scripts/with-heavy-lock.mjs` (a copy of the fleet-ops template; do not edit it here). `[heavy-lock] waiting` means another repo's check is running. Without fleet-ops the gate just runs.
- To drive a feature as a user and keep evidence, use `.cursor/skills/verify-manraj-site/SKILL.md`. It shares the gate's server code (`scripts/local-server.mjs`).
- The gate sets `GATE_SMOKE=1`, which makes `src/lib/live.ts` return its fallback figures with no request. Any new server-side fetch must check it first. Never set it in Vercel.
- The npm scripts call tools as `node node_modules/...` because the `&` in this folder's path breaks the `.bin` shims on Windows. Keep them that way.
- `playwright` is pinned to the version whose Chromium is already in `%LOCALAPPDATA%\ms-playwright`. Do not bump it without checking that; never download another browser.
- When the gate is green and a different model has reviewed the diff, squash to one commit and merge/push to `dev`.
- Vercel never builds from Git (`vercel.json`; check with `sh scripts/test-vercel-ignore.sh`). The notes sync deploys its own notes (next line but one).
- Production only on Manraj's explicit yes, except notes-only syncs (below): `vercel deploy --prod --yes` from a clean checkout of `main` (Vercel builds it in about 20 seconds), then verify the live URL. Do not use `vercel build` with `--prebuilt` on this PC: it fails on Windows with `Unable to find lambda for route`. Write the released commit's full SHA to `%LOCALAPPDATA%\hermes\reel-pipeline\site_deployed` afterwards: the sync compares against it.
- Notes-only syncs deploy themselves (Manraj, 1 Jan 2027). After its push passes the gate, `site.py deploy` releases that commit from its own clone (`D:/site-release`) when everything since `site_deployed` is under `content/notes/` or `public/notes/`. A sync that only changed view counts is not released. Any other change waits for his yes, and he gets a Telegram message. Delete `site_deployed` to switch this off.

## Safety hooks

- `.claude/settings.json` runs `scripts/hooks/safety-guard.mjs` before each Claude Code Bash, PowerShell, Read, Edit, Write, MultiEdit and NotebookEdit call. It blocks force pushes, `--no-verify`, `git reset --hard`, secret files (`.env.example` and the other templates stay readable), recursive deletes and file edits outside the repo, downloads piped into a shell, and `format`/`diskpart`/`shutdown`. `test/safety-guard.test.mjs` pins what it blocks and allows; add a case there with any rule change.
- It assumes any `cd` may fail or be skipped, so `cd src; rm -rf ../.next` is blocked and `cd src && rm -rf ../.next` is not. Input it cannot read is blocked.
- It catches mistakes, not a determined bypass: it cannot see inside script files or shell variables.
- `.githooks/pre-push` runs `npm run check` before every push, including the notes sync's. Turn it on once per clone: `git config --local core.hooksPath .githooks`. Never skip it with `--no-verify`.
- `.codex/config.toml` keeps Codex writes inside the repo. Codex ignores it until the project is trusted.

## Review and promotion

- A different model than the author reviews the change before it is merged into `dev`.
- Promote `dev` to `main` only when the local gate passes and that review is done.
- Merging or pushing to `main` does not deploy. Production is the manual deploy in Local gate.
- After a production deploy, confirm it with a live fetch of the canonical https://www.manrajssidhu.com (homepage and `/notes`).

## Content rules

- Keep NowVertical client material off the site.
- `getNotes()` in `src/lib/notes.ts` is the publish gate: a note is a draft unless it has a post link, a human title, a real summary, and a cover file under `public/`. Held notes are named in the build log.
- Do not weaken `cleanText()` / `cleanGuide()` or their tests. They strip Metricool lines, Drive paths, render specs, tracker codes and comment-keyword CTAs so a sync cannot publish them.

## Design skills

- **Source of truth:** `design.md` (locked), with the tokens in `src/app/tokens.css`. It always wins over any skill default, `design/taste.md` or component library. Never install or apply a new design system over it (no design.how Quartz/Glaze/Lime/Sodium, no theme swaps, no design-system-boss/build/migrate playbooks).
- **Before UI work:** read the spec and `design/taste.md`, then use emil-design-eng, apple-design, design-taste-frontend and frontend-design. Propose 2–3 directions only for genuinely new screens with no existing pattern. design-taste-frontend is not vendored here (it ships scripts and a Stop hook); use the `taste-skill:design-taste-frontend` plugin already installed at user level on this PC, and only for its taste rules, never its redesign or gate flow. Never install, update or restore any skill or plugin without asking Manraj first.
- **Before restyling:** run `token-mapping` on the files you'll touch. It is a read-only report; use existing tokens and list gaps for Manraj rather than inventing new tokens.
- **Before shipping any UI change:** run `ui-review` on the changed screens against a local build at 390 and 1280 px (keyboard, focus, loading and error states). It reports, it does not auto-fix: fix `blocking` items, list `should-fix` items in the PR or handoff. Save reports to `.ui-review/` (gitignored). Never click anything that writes to shared or production data.
- **Screenshots:** use Playwright with the Chromium already in `%LOCALAPPDATA%\ms-playwright`; never download more browsers.
- **Components:** 21st.dev, Magic UI, OriginKit, MotionSites (see `ui-component-sources` in Manraj's Notion Agent HQ > Skills; it is not an installed skill). The 21st MCP now signs in with OAuth; its Claude Code plugin is `/plugin install 21st --marketplace 21st-dev/magic-mcp` (user-level, ask Manraj before installing).
- Skills live in `.claude/skills/`, pinned in `skills-lock.json`. Restoring them with `npx skills@latest install` downloads and runs a package, so ask Manraj first.
