# Design

The locked spec is [`design.md`](../design.md). The short mood summary is [`design/taste.md`](../design/taste.md). Token values live in `src/app/tokens.css`. This page only adds what those do not cover. When they disagree, `design.md` says it wins. Known drift: display font, corner radius and card shadow differ in `tokens.css`; ask Manraj before changing either side.

## Principles that settle trade-offs

- Restrained but alive. Motion invites clicking; it never competes with the work (`design.md`, Motion).
- Editorial index over card grid on the home page.
- Existing tokens and components before new ones. Report token gaps to Manraj (`AGENTS.md`, Design skills).

## Components to reuse

All in `src/components/`.

- Page frame: `Masthead` (includes `CommandPalette` search), `Colophon`, `Reveal` (scroll rise, CSS only).
- Content: `NoteCard`, `GuideCard`, `ProjectEntry` (case study and image zoom), `WorkIndex` (filtered project rows), `SlideDeck`, `TikTokEmbed`, `FollowRow`.
- Controls: `.btn`, `.btn-quiet`, `.btn-small`, `.notes-chip` (rules in `design.md`, Controls).
- CSS is split by area in `src/app/*.css`. `tailwind.config.ts` mirrors colour and font tokens.
- `src/stageshow/kit` is a vendored demo kit for the hero only.

## Accessibility

- Skip link to `#main` on the home page (`src/app/page.tsx`).
- Visible focus ring using `--color-focus` (`src/app/base.css`). Never remove it without a replacement.
- Tap targets about 44px (`design.md`, Controls).
- Never blue type on paper (contrast, `design.md`, Material).
- Dialogs use `<dialog>` or `role="dialog"`, close on Escape and return focus (`ProjectEntry.tsx`, `CommandPalette.tsx`).
- Decorative or duplicate content is `aria-hidden`; the hero demo is described by its figure label (`Hero.tsx`).
- Review changed screens at 390 and 1280 px (`AGENTS.md`, `ui-review`).

## Motion rules

- Full rules: `design.md`, Motion. Styles live in `src/app/interactive.css`.
- `prefers-reduced-motion` ends animation at once (`src/app/base.css`). JS motion must check it too (`CountUp.tsx`, `ShelfNav.tsx`).
- The page must read the same without JS or scroll timelines.
- Never animate the hero head's opacity (it is the LCP element).
