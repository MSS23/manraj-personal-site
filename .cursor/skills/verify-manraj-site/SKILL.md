---
name: verify-manraj-site
description: Drives manraj-personal-site (the Next.js site behind www.manrajssidhu.com) in a real browser on a local production build, and keeps screenshots and ARIA snapshots as proof. Use after changing site search, guides, notes, the project index, the /r keyword links or their data, or when asked to verify the site.
---

# Verify manraj-personal-site

The surface is a public, read-only website: no login, no database, no writes. The data is the JSON in `content/notes/` and `src/data/projects.ts`, so there is nothing to seed. Run every command from the repo root with Node 22 after `npm ci`.

```bash
node .cursor/skills/verify-manraj-site/verify.mjs launch [run-id]
node .cursor/skills/verify-manraj-site/verify.mjs doctor
node .cursor/skills/verify-manraj-site/verify.mjs drive <feature>
node .cursor/skills/verify-manraj-site/verify.mjs cleanup
```

Each command exits 0 on success and 1 with the reason on failure.

## Launch

`launch` builds the checkout, then serves it with `next start` on a free 127.0.0.1 port. It is ready when it prints `ready: http://127.0.0.1:<port>`, which means the home page answered 200.

- The build waits for the PC-wide heavy lock. `[heavy-lock] waiting` is normal.
- It sets `GATE_SMOKE=1`, so user counts are the fallback figures and nothing calls Clerk. No env vars are needed.
- One instance per checkout, because every build writes the same `.next`. `launch` refuses while an earlier run is up. Do not run `npm run check` or `npm run build` in this checkout until `cleanup`.
- The build is a snapshot. After editing code or notes, run `cleanup` and `launch` again.

## Doctor

`doctor` is read-only. It checks that the process is the one `launch` started, that `.next` and the commit have not changed since, that `/notes` is served from that build, and that `/search.json` lists pages, projects, guides and notes. It does not notice uncommitted edits. `drive` runs it first.

## Drive

`drive <feature>` runs one journey from [features/](features/README.md) in headless Chromium, at 1280 and 390 px: `site-search`, `guides-search`, `notes-browse`, `project-index`, `keyword-links`.

- Journeys use roles and accessible names, with a few class names and ids where the page has no better handle.
- Expected titles and counts come from `/search.json` and `content/notes/`, so a notes sync does not break them.
- Only GET requests to the local server get through. Everything else is aborted and listed under `blocked` in `result.json`; an attempted write or a page error fails the journey.
- To cover something new, add a journey to `FEATURES` in `verify.mjs` and a file in `features/`.

## Evidence

Evidence goes to `gate-artifacts/verify/<run-id>/` (gitignored):

- `<feature>-<width>/<n>-<step>.png` and `.aria.txt`, taken after every step, including a failed one
- `<feature>-<width>/result.json`: steps, the URL after each, blocked requests, problems, build and commit
- `server.log`

A proof uses the visitor's path (click, type, press), not a direct call. It shows the action and the result, and compares what is on screen with a second source: the stored note or `/search.json`. Look at the screenshots before calling a visual change good; the journeys check behaviour, not looks. A journey that fails is a finding. Do not loosen it to get a pass.

## Cleanup

`cleanup` stops only the process that `launch` started, waits until the port is closed and removes `state.json`. Evidence stays. Run it after a failed run too. It leaves `.next`; delete that folder when you are done, unless `next dev` is running here.

## Keeping it honest

When the site changes, run `/maintain-verification-skill` (pstack) to check the feature map against the app.
