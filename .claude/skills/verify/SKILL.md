---
name: verify
description: Proves a change to manrajssidhu.com works, by running the local gate and driving visitor journeys (search, guides, notes, project index, /r links) in a real browser on a local production build. Use after changing UI, routes, libs or content data, before merging, or when asked to verify.
---

# Verify

Read and follow `.cursor/skills/verify-manraj-site/SKILL.md`. It holds the launch, evidence and cleanup rules.

Run from the repo root with Node 22, after `npm ci`.

- Always, before merging: `npm run check` (typecheck, lint, tests, build, browser smoke at 1280 and 390 px).
- No browser needed yet: `npm run ci:local` (the same without the smoke).
- Changed site search, guides, notes, project index, `/r` links or their data:
  - `node .cursor/skills/verify-manraj-site/verify.mjs launch`
  - `node .cursor/skills/verify-manraj-site/verify.mjs doctor`
  - `node .cursor/skills/verify-manraj-site/verify.mjs drive <site-search|guides-search|notes-browse|project-index|keyword-links>`
  - `node .cursor/skills/verify-manraj-site/verify.mjs cleanup` (also after a failed run)
- Changed `vercel.json`: `sh scripts/test-vercel-ignore.sh`.
- Do not run `npm run check` or `npm run build` while a `launch` is still up.
- UI changes also need the `ui-review` skill (see `AGENTS.md`, Design skills).
