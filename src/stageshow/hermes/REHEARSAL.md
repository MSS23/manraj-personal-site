# Rehearsal: Hermes hero demo

Built with the stageshow skill. The kit is vendored in `src/stageshow/kit` (MIT, `src/stageshow/LICENSE`).

## Gold copied

`examples/telegram` (phone running off the top of a 400 x 520 stage, `Thread` / `Bubble` / `Stamp`, touch cursor, `play="once"`).

## What changed from the gold

- Story: a bot thread instead of a chat between friends. Four beats: a raw clip is in the thread; typing dots grow into "Cut, subtitled, captioned"; the reel arrives with its subtitle and the approval keys; one tap on Approve folds the keys into "Scheduled · Tue 10:00".
- Every string comes from the Hermes case study (`src/data/projects.ts`, `entry-hermes`). The clip lands in Drive, not in Telegram, so the bot announces it.
- Look: the wallpaper is the site's blue-grey instead of Telegram's green; the accent is `#2383e2`; no plate behind the phone, the page is the ground.
- Bubbles keep the kit's geometry. The video frame and the key row back out of the bubble padding with their own margins.
- Compact (below 400 wide): 358 x 480, phone 330 wide, cut at the bottom too (under the composer); the smallest type steps up to 13px.
- The video frames are the site portrait; the raw one is desaturated.

## Filmed

`film.mjs --gate` against the home page on `next dev`, `--select .hero-demo`, 12 frames at 1 s:

- 1440 wide: `rehearsal passed`.
- 390 wide: `rehearsal passed`.

One change to the film script was needed on this host: Next bundles the kit's CSS and the demo's into one chunk, so the kit-override check could not tell them apart by URL. In the copy used for filming it counts only rules under `.hm`.

Lines left, judged intentional:

- `layout: div.ss-bubble leaves 0px below its last child`: the key row's bubble is transparent and the keys fill it.
- `steps in its box` on the header pill and the composer field at 390: both sit still during the story; reported while the page settles.

## Not checked

- Safari, Firefox and a real phone.
- The fresh-eye review in `references/review.md` was not run by a second reader.
- Coverage is `inconclusive` (sampling gaps in headless Chrome), so motion between samples was judged from the contact sheets only.

## Re-film

Copy the skill's `scripts/` next to a `node_modules` with `playwright-core`, start `next dev`, then:

`node scripts/film.mjs "http://localhost:3000/" --select ".hero-demo" --width 1440 --every 1000 --count 12 --gate --out shots/wide.png` (and `--width 390`).
