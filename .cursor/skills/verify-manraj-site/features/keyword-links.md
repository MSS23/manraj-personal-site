# Keyword links

Someone who comments a keyword gets a DM with a short link. The link opens the note with that guide.

## Sub-features

- `link-post` uses the post in the link to pick the exact note.
- `link-keyword` uses the keyword alone, in any case.
- `link-unknown` lands on the guides page instead of an error.

## How to get to it (user POV)

- Open `/r/<keyword>/<post>` from the DM. `<post>` is an Instagram shortcode or a TikTok video id.
- Open `/r/<keyword>`.

## Driving it with verify.mjs

Preconditions: `doctor ok`, and a published note with a one-word keyword and an Instagram link. Run `verify.mjs drive keyword-links`.

- **Open the link the DM sends.** Open `/r/<KEYWORD>/<shortcode>` for that note. It lands on `/notes/<slug>#guide` with the note's title.
- **Keyword only, in lower case.** Open `/r/<keyword>`. It lands on a note whose stored keyword is the same.
- **Unknown keyword.** Open `/r/zzqqxx`. It lands on `/guides`.

## Gotchas

- Several notes can share a keyword. Without a post the newest wins, except `START`, which always opens one fixed note. So the two links may open different notes.
- `#guide` is always in the address, but a note without build steps has no such section and opens at the top.
- TikTok ids use the same lookup but are not driven.
