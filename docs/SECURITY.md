# Security: threat model

A public, read-only Next.js site. No visitor accounts, no database, no forms that submit to a server.

## What is protected

1. The two Clerk secret keys, `CLERK_SECRET_KEY_VGC` and `CLERK_SECRET_KEY_DRAFT`. They belong to other apps with real users, and a Clerk secret key can do far more than count users. This is the most valuable thing here (`src/lib/live.ts`).
2. Integrity of what is published: no private production notes, local paths or client material.
3. The production site and domain: who can deploy.
4. The owner's machine, where agents and the sync run.

## Trust boundaries

- **Sync to repo.** An external script writes `content/notes/*.json` and commits to `main` (`README.md`, Notes; `AGENTS.md`, Branching). Treat that text as untrusted until `cleanText`, `cleanGuide` and `draftReason` have run (`src/lib/notes.ts`).
- **Server to Clerk.** Keys are read server-side only. Only counts reach the page.
- **Browser to third parties.** TikTok and Instagram iframes after a tap; Vercel Analytics; outbound links to Notion.
- **URL to server.** `/r/<keyword>`, `/r/<keyword>/<post>` and `/og/note/<slug>` take user input. It is only matched against known notes; redirects go to internal paths.

## Realistic attackers

- Bots and scanners hitting public routes.
- A compromised dependency or agent skill.
- Not an attacker, but the likeliest harm: a sync or an agent publishing or deleting something by mistake.

## Controls that exist

- Publish gate and text cleaning, with tests (`src/lib/note-types.ts`, `test/clean-text.test.mjs`, `test/publish-gate.test.mjs`).
- JSON-LD built from note text escapes `<` (`src/app/notes/[slug]/page.tsx`, `src/app/guides/page.tsx`).
- `dangerouslySetInnerHTML` for case studies takes only hand-written `src/data/projects.ts` (`ProjectEntry.tsx`).
- External `target="_blank"` links use `rel="noopener noreferrer"`.
- `/dev/break-ui` returns 404 in production.
- Gate and verify runs use `GATE_SMOKE=1`, so no Clerk call; the browser blocks other hosts (`scripts/smoke.mjs`, `verify.mjs`).
- Claude safety hook and permission denies (`scripts/hooks/safety-guard.mjs`, `.claude/settings.json`, `test/safety-guard.test.mjs`); pre-push gate (`.githooks/pre-push`); Codex write limits (`.codex/config.toml`).
- Git pushes never deploy (`vercel.json`).

## Rules for changes

- Env files stay ignored. Never expose a secret to client code or a `NEXT_PUBLIC_` variable.
- Any new server-side fetch checks `GATE_SMOKE` first (`AGENTS.md`).
- Do not render note or other synced text as raw HTML.

## Accepted risks

- The safety hook catches mistakes, not a determined bypass (`AGENTS.md`, Safety hooks).
- Note data is committed by the sync without human review of the diff; the gate is the filter.
- Public user counts and the public contact address are on purpose.

## Not worth defending against

- Scraping of public content, or people reading `/search.json`, the feed or draft-free JSON in the repo.
- CSRF, auth, session or SQL injection work: there is nothing of that kind here.
- Rate limiting beyond what Vercel provides.
