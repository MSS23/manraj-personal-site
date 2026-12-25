# Design: manraj-personal-site

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Shape of the first page: Index-First (the home page leads with the index of twelve projects after a Stage hero)
- Theme: Studio
- Axes: light/roman-serif/cool · posture: restrained
- Colours: the site's previous palette (Notion-grey paper, #37352f ink, #2383e2 blue), kept by request; only the coordinates changed, the material did not
- Heroes per route: Stage (/), Index (/notes, /portfolio), Settled (/notes/[slug])

## Tokens
`src/app/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: #fbfbfa;  --color-paper-hi: #ffffff;  --color-paper-2: #f7f6f3;  --color-paper-3: #f1f1ef;  --color-paper-deep: #f4f3ef;
  --color-ink: #37352f;  --color-ink-2: #6f6e6b;  --color-muted: #6f6e6b;  /* #787774 is 4.3:1 on paper; one step darker clears the floor */
  --color-rule: #ededec;  --color-rule-strong: #d6d5d2;
  --color-accent: #2383e2;  --color-accent-fill: #1768b0;  --color-accent-soft: #e7f3f8;  --color-accent-ink: #ffffff;  --color-focus: #1768b0;
  --font-display: var(--font-hedvig), "Hedvig Letters Serif", ui-serif, Georgia, serif;  --font-body: var(--font-geist), "Geist", ui-sans-serif, system-ui, sans-serif;
  --radius-card: 3px;  --radius-pill: 3px;  --rule-hair: 1px;  --shadow-card: none;  --shadow-sheet: (the one shadow, for paper objects only);
}
```
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `tokens.css`. Fonts load through `next/font/google` in `src/app/layout.tsx`.

## Positioning
- The owner is an AI engineer. The site reads as a professional's portfolio with an easy contact: no services, prices, hire or consulting language anywhere (the owner's request). Areas of practice are stated as what gets built (`#expertise`), each pointing at the project that shows it.
- Home order: Stage hero (portfolio first, contact second) · Index · Expertise · About · Figures · How I build · Notes · Contact (a short mailto form, the email, LinkedIn). /portfolio opens with the three that show the range.
- No newsletter: the Substack is dormant (newest post 2026-05-10, checked 2026-12-11), so the site has no email signup and no copy that promises emails. Substack stays only as a plain link in the follow row (`FollowRow.tsx` SOCIALS, which feeds JSON-LD `sameAs`) and the footer. The `newsletter` note kind and old newsletter notes stay: they are published history.

## Material
- The proof ground (`.proof`: dot grid under grain) on the hero, the nav and the footer only; clean paper elsewhere.
- Crop marks (`.crop`) on every printed piece: a sheet, a photograph, a card. Put the class on an unclipped wrapper, never on the `data-slot` itself.
- Blue draws construction: `--color-accent` (#2383e2) for the hero guide, the nav underline and hover underlines; `--color-accent-fill` (#1768b0) for the one filled button and the focus ring. Never blue type on paper (#337ea9 and #2383e2 both fall under 4.5:1).
- Two rules: `--color-ink` opens a set (`.index`, `.facts`, `.figures`, `.works`, `.ledger`), `--color-rule` parts its rows.

## Controls
- Primary: `.btn`, blue fill (`--color-accent-fill`), white text, 1px ink border with a second rule inset 2px, 2px radius, 48px. One per page.
- Secondary: `.btn-quiet`, the same box on paper-hi; `.btn-small` at 44px for the nav.
- The masthead Contact is `.btn-quiet` with an ink border, so the page's own CTA (hero "Explore projects", a note's "Open guide") is its one filled `.btn` (2026-12-24).
- Note guides (`.note-guide`): source lists written `1.` render as an `<ol>` with tabular `01` step numbers; `-` lists render as a `<ul>` with a blue hairline dash. Section labels are small sans uppercase eyebrows over a rule; code sits in a paper-2 monospace well.
- Unslop rules (2026-12-24): a section head is its heading alone unless the lead says something new; status tags show only the exception (a shipped project's "Live" is not printed, "Private repo" or "Demo" is); a reel poster carries the play button and the "Open on" link, no second label; image slots wait on flat paper-2, no gradient.
- Fields: 44px, a 1px muted border, the focus ring as an inset outline.
- Guide card (`.guide-card`, `GuideCard.tsx`, a server component): one card for /guides and the home page's featured three. Keyword tags (`.guide-card-keyword`, also the tag on note cards), the title as plain text, then one `.btn-quiet.btn-small` "Open guide" and quiet text links (`.guide-card-more`) to the note and the videos. The action row sits at the card's foot; on phones the button takes the full row. No filled `.btn` on a card.

## Motion
- Character: restrained but alive (changed on purpose 2026-12-11; it was "still, no reveal"). The owner asked for a site people want to click around. All of it lives in `src/app/interactive.css`.
- Entrances: the hero copy rises once on load; the hero demo plays once when it scrolls into view and holds its last frame. Sections rise as they scroll in (`animation-timeline: view()`, CSS only; browsers without it show the page at rest). Index rows replay a short stagger when the shelf filter changes.
- Loops: no decorative loops. The live dot beats three times and stops. Nothing else loops.
- State changes at `--dur-short` on `--ease-out`; disclosures open on `grid-template-rows`; under reduced motion everything ends at once and scroll reveals are off.
- The hero head animates position only, never opacity: it is the LCP candidate.

## Interaction
- Search: the masthead button, `/` or Ctrl/Cmd+K opens a `<dialog>` palette over pages, projects, guides and notes. The index is `/search.json` (static), fetched on first open; `matchItems()` in `src/lib/search.ts` ranks it and is unit-tested.
- Index (`#work`): shelf filter chips (the `.notes-chip` control), and on a mouse a preview card with the project's screenshot and result line that follows the pointer. Touch and screen readers get the result line in the row.
- Hero demo: one stageshow scene (`src/stageshow/hermes`, kit vendored in `src/stageshow/kit`) in the hero's right column. It shows Hermes in Telegram: a raw clip, the bot's edit, the reel, one tap to a posting slot. Every string must be backed by the Hermes case study on /portfolio. Reduced motion shows the poster (the finished thread). Below 400px wide it draws its compact design. Change it only through the skill and re-film with the gate (`src/stageshow/hermes/REHEARSAL.md`). The portrait lives in About.
- Figures count up once when they scroll into view; the server renders the final value.
- Portfolio shelf nav (`ShelfNav.tsx`): the four shelves as chips that stick under the masthead while `#projects` scrolls, the shelf in view lit. Its offset is the measured masthead height, since the masthead is two rows on phones.
- /portfolio, /notes, /guides: cards and rows rise one by one as they enter (same CSS scroll timeline). On the portfolio the animation sits on `.entry-row`, never on `.entry`: an animated ancestor becomes the containing block of the fixed zoom overlay and clips it.

## Exports
`tokens.css` in this project. `tailwind.config.ts` mirrors the colour and font roles as `var()` utilities (`bg-paper`, `text-ink`, `font-display`). DTCG or shadcn blocks are added here on request, per `export-formats.md`.
