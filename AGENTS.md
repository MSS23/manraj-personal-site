# Agent runbook — manraj-personal-site

How to change this site. For humans, start with `README.md`.

## Branching

- One short-lived branch per piece of work, cut from `origin/dev`.
- Squash-merge into `dev`, then delete the branch remotely and locally. Never merge a feature branch straight into `main`.
- The daily notes sync commits straight to `main`. Before promoting `dev` to production, merge `origin/main` into `dev` so those notes are included.
- Squash merges do not record the feature commits as ancestors, so a leftover branch can look like it still has unique work. Check with `git cherry` / patch-ids before treating it as unmerged.
- Do not create new worktrees, clones or copies on the Windows C: drive. Delete temp build output (`.next` and similar) when you are done.

## Checks

Run the full local suite before merging:

```bash
npm run ci:local   # typecheck, lint, test, build — same steps as GitHub Actions
```

Paste the result in the PR or the squash commit message. `npm test` covers `cleanText` / `cleanGuide` and the publish gate (`draftReason`, titles, related notes, reading time).

GitHub Actions also runs that suite on PRs and on pushes to `main`, except markdown-only changes (which are ignored) and notes-only pushes to `main` (Vercel already builds production for those). Put `[skip ci]` in the commit message when Actions minutes must not be used.

## Review and promotion

- A different model than the author reviews the change before it is merged into `dev`.
- Promote `dev` to `main` only when those local (or CI) checks pass and that review is done.
- Production is a merge or push to `main`; Vercel deploys automatically. `ignoreCommand` in `vercel.json` skips a build when only `docs/` or `*.md` changed since the last successful deploy. Test that with `sh scripts/test-vercel-ignore.sh`.
- After a production deploy, confirm it via the GitHub deployments API and a live fetch of the canonical https://www.manrajssidhu.com (homepage and `/notes`).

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
