# Product

The public site at https://www.manrajssidhu.com (`README.md`).

## Who it is for

- People judging Manraj's work: a professional portfolio with an easy contact (`design.md`, Positioning).
- People who saw a reel or carousel and want the guide. Comment-keyword DMs send them to `/r/<keyword>` (`src/app/r/[keyword]/page.tsx`).

## The job

- Show what Manraj builds, as projects with case studies (`src/data/projects.ts`, `/portfolio`).
- Publish the write-up and build guide for each post (`content/notes/`, `/notes`, `/guides`).
- Make contact easy: a form that drafts an email, the address, LinkedIn (`src/components/Contact.tsx`, `ContactForm.tsx`).

## Principles

1. **Never offer services.** No services, prices, hire or consulting language anywhere. This is the owner's rule (`design.md`, Positioning). Say what gets built and point at the project that shows it.
2. **Show only what is real.** Real screenshots. Demo text must be backed by the Hermes case study (`design.md`, Interaction). A missing live figure falls back to the last known number, never zero (`src/lib/live.ts`).
3. **Hold back rather than publish half a note.** No post link, human title, summary or cover means no page (`draftReason` in `src/lib/note-types.ts`).
4. **Production notes never reach visitors.** Keep `cleanText()` and `cleanGuide()` strict (`AGENTS.md`, Content rules). Ordinary copy that names a tool must survive (`test/clean-text.test.mjs`).
5. **Give the resource directly.** The site links the guide instead of asking for a comment (`stripCta`, `src/lib/note-types.ts`).
6. **The daily sync must not break anything.** Tests and journeys derive titles and counts from the data, not fixed lists (`scripts/smoke.mjs`, verify skill).
7. **Third parties load only when asked.** Reel players load after a tap (`src/components/TikTokEmbed.tsx`). Analytics is the exception (`src/app/layout.tsx`).
8. **Deploys are deliberate.** Git pushes never build. Production needs Manraj's explicit yes (`AGENTS.md`, Local gate).

## What it does not do

- No newsletter signup or email promises. Substack is only a link (`design.md`).
- No accounts, database, CMS or write endpoint. Content is files in the repo.
- The contact form sends nothing from the page (`src/components/ContactForm.tsx`).
- No NowVertical client material (`AGENTS.md`, Content rules).
- No dark theme (`src/app/layout.tsx`, `tokens.css` `color-scheme: light`).
