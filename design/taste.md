# Design taste — manraj-personal-site
Updated: 2026-12-14

`design.md` (the locked design spec) and `src/app/tokens.css` win over this file. This is a short summary for agents; when they disagree, follow the spec and the tokens.

## Mood (3–5 words)
Editorial, restrained, studio, alive.

## Colours
- Ground: #fbfbfa (`--color-paper`)  Ink: #37352f (`--color-ink`)  Accent: #2383e2 (`--color-accent`, construction lines only)
- Supporting: #1768b0 (`--color-accent-fill`, the one filled button and the focus ring) · #6f6e6b (`--color-ink-2` / `--color-muted`)
- Never blue type on paper.

## Type
- Display: `--font-display` (`tokens.css` and `layout.tsx` load Fraunces; `design.md` still names Hedvig Letters Serif, so ask Manraj which is meant), weight 500, tracking -0.025em, line-height 1.05
- Body: Geist (`--font-body`), 16px (`--text-md`), line-height 1.55; lead text 18–22px at 1.45

## Spacing & layout
- Density: restrained, editorial index
- Margins: 1440px container, 64px gutter, 32px column gap
- Section gap: 120 / 144 / 176px (`--section-gap-s` / `--section-gap` / `--section-gap-l`)
- Radius: `--radius-card` / `--radius-pill` (`tokens.css` sets 12px / 8px; `design.md` says 3px, so ask before changing either)

## Motion
- Feel: restrained but alive. Sections rise once on scroll; the stack ticker is the only loop.
- Durations: 120 / 220 / 420ms (`--dur-micro` / `--dur-short` / `--dur-long`)
- Easing: `--ease-out` cubic-bezier(0.16, 1, 0.3, 1) for state changes
- Reduced motion: everything ends at once, scroll reveals off, the ticker stands still, the hero demo shows its poster.

## Imagery & icons
Proof ground (dot grid under grain) on the hero, nav and footer only. Crop marks (`.crop`) on printed pieces: sheets, photographs, cards. Real project screenshots; the hero demo is the Hermes stageshow scene. Icon set: TBD.

## References
`design.md` · `src/app/tokens.css` · `src/app/interactive.css` · `tailwind.config.ts`

## Avoid
- Services, prices, hire or consulting language; newsletter signup copy.
- Blue type on paper; more than one filled `.btn` per page; a filled `.btn` on a card.
- New loops or reveal effects beyond those in `design.md`; animating the hero head's opacity (it is the LCP element).
- NowVertical client material.
