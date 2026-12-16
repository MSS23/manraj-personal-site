# Guides search

`/guides` lists every free guide. A visitor types the keyword they saw in a video and gets the guide for it.

## Sub-features

- `guides-list` shows one card per guide.
- `guides-keyword` filters by keyword or title.
- `guides-share` keeps the query in the address as `?k=`.
- `guides-empty` offers a way back when nothing matches.

## How to get to it (user POV)

- Choose `Guides` in the header.
- Open a shared `/guides?k=<keyword>` link.
- Open `/r`, which redirects here.

## Driving it with verify.mjs

Preconditions: `doctor ok`, and at least one published guide has a keyword. Run `verify.mjs drive guides-search`.

- **Open from the menu.** Choose `Guides`. The page shows as many cards as `/search.json` has guides.
- **Search the keyword from a video.** Type the first guide's keyword. The address gets `?k=<keyword>`, the count reads `<n> of <total> guides`, and the guide's card links to its stored Notion address.
- **Reload the shared link.** Reload. The keyword is still in the box and the card is still there.
- **No match, then see all.** Type `zzqqxxzzqqxx`. `No guides match` appears. Choose `see all guides` and every card returns.

## Gotchas

- Matching forgives typos: one edit for 3 to 5 characters, two for longer. Use a long nonsense word to get no match.
- `Open guide` goes to Notion. The journey checks the address, not that the Notion page is public.
- The `/r` redirect is not driven.
