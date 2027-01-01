# Manraj Sidhu — Personal Site

Next.js (App Router), TypeScript and Tailwind. Live at https://www.manrajssidhu.com on Vercel.

## Run locally

Needs Node 22 (`engines` in `package.json`).

```bash
npm ci
npm run dev        # http://localhost:3000
```

Checks:

```bash
npm run check      # local gate: typecheck, lint, test, build, browser smoke (see AGENTS.md, Local gate)
```

`npm test` covers `cleanText` / `cleanGuide` and the publish gate. Agents should follow `AGENTS.md` for branching, review and promotion.

Vercel never builds from Git pushes; production is a manual deploy (see `AGENTS.md`, Local gate).

## Environment

Optional. Without them the live user counts fall back to the last known figures in `src/lib/live.ts`.

| Variable | Used for |
| --- | --- |
| `CLERK_SECRET_KEY_VGC` | VGC Team Report user counts (hero figures, project meta) |
| `CLERK_SECRET_KEY_DRAFT` | Draft Simulator user count |

Dev only: `BREAK_UI=1 npm run dev` adds stress-test fixtures as `/notes/w1`…`/notes/w5`; `/dev/break-ui` renders the layouts against worst-case data.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Home: hero, about, work index, figures, featured guides, newest six notes, contact |
| `/search.json` | Static index for the site search palette (pages, projects, guides, notes); fetched when the palette first opens |
| `/portfolio` | Every project's full case study, grouped by shelf (bucket) |
| `/notes`, `/notes/<slug>` | Reels, motion reels and carousels with their write-ups and build guides |
| `/guides` | Every guide a comment keyword unlocks, with keyword search (`?k=`). Cards are `src/components/GuideCard.tsx`, shared with the home page's featured guides |
| `/r` | Permanent redirect to `/guides` |
| `/r/<keyword>`, `/r/<keyword>/<post>` | Short links the comment-keyword DM sends; they redirect to the note's guide, or to `/guides` when nothing matches |
| `/feed.xml`, `/sitemap.xml`, `/robots.txt` | Feeds for readers and crawlers |

There is no newsletter signup: Substack is only a link in the follow row and the footer (see `design.md`, Positioning).

Canonical URLs, `metadataBase`, the sitemap and the feed all use `https://www.manrajssidhu.com` (the apex redirects to `www`).

## Notes

Each note is one JSON file in `content/notes/<slug>.json` (type `Note` in `src/lib/note-types.ts`), with its cover and slides in `public/notes/<slug>/`. The external sync (`site.py`) writes these files.

`getNotes()` in `src/lib/notes.ts` is the publish gate. A note shows on the site only when it has:

- a post link (TikTok, Instagram, Substack or LinkedIn),
- a human title (not a file slug like `1460-docs-every-commit-house`),
- a real summary once production notes are stripped,
- a cover image that exists under `public/`.

Each sync rewrites the reel and carousel note files, so a summary written by hand goes in `src/data/note-summaries.ts` (keyed by slug), which wins over the synced one. A cover added by hand at `public/notes/<slug>/cover.jpg` survives: the sync keeps an existing reel cover.

Anything else stays a draft: no page, no sitemap entry, and its `/r` link falls back to `/guides`. `cleanText()` strips Metricool scheduling lines, Drive and local paths, render specs, tracker codes, hashtags and the comment-keyword CTA from summaries and bodies at build time, so a sync that leaks them cannot publish them. It trims each line first, then matches production labels only at the start of a sentence, so indented metadata is caught too (`Metricool: scheduled`, `Drive:`, `Master:`, `Motion slides`, ...) plus two structured shapes anywhere (a `G:/My Drive/` path, a tracker code in brackets like `(STACK-24)`), so copy that names a tool (`I use Metricool: it ...`), a workflow (`Gmail trigger → new row in Google Sheets → Slack`) or a slide (`Save slide 4 for the prompt`) stays; `test/clean-text.test.mjs` pins both sides. The build log names every posted note the gate holds back, with the reason (`[notes] ... posted but held back:`).

`cleanTitle()` drops a trailing production tag such as `(carousel 1167)` or `(on screen: ...)` from titles, hooks and summaries, and `cleanGuide()` drops the carousel `Versions: ... Source reel row:` line.

## Projects

Edit `src/data/projects.ts`. Each project is a typed object with a `bucket` (shelf), meta list, optional lead image and a `detail` array of typed blocks. The home page headings are derived from `projects` and `buckets`, so adding a project or shelf updates the counts.

Opening `https://www.manrajssidhu.com/portfolio#entry-mcp` jumps to that case study.

## Images

Covers, slides and the portrait go through `next/image` (Vercel image optimisation). `public/assets/og-image.png` is the 1200x630 social card. Reel players load only after a tap, and starting one stops any other on the page.
