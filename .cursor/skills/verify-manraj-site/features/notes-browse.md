# Notes browse

`/notes` shows every published reel and post. A visitor filters or searches them and opens one.

## Sub-features

- `notes-kind` filters by kind.
- `notes-open` opens a note's own page.
- `notes-search` searches titles, text and tags.
- `notes-clear` resets every filter.

## How to get to it (user POV)

- Choose `Notes` in the header.
- Follow a note link from the home page, site search or a guide card.

## Driving it with verify.mjs

Preconditions: `doctor ok`, and published notes of at least two kinds, one of them reels. Run `verify.mjs drive notes-browse`.

- **Open all notes.** Open `/notes`. The number of cards matches the notes in `/search.json`.
- **Filter by kind.** Choose `Reels`. The button is pressed, and the cards and the `<n> of <total> notes` line match its count.
- **Open a note.** Choose the first card's title. The note page shows the same title and a `Play` button, and its stored file says it is a reel.
- **Back, then search with no match and clear.** Choose `All notes`, type `zzqqxx`, and `Nothing matches that yet.` appears. Choose `Clear filters` and every card returns.

## Gotchas

- Kind buttons exist only for kinds with published notes, and disappear if only one kind is left. On 16 Dec 2026 no carousel was published, so the swipeable slide viewer cannot be reached and is not covered.
- A missing note is often a held draft, not a bug. The `launch` build output names each posted note that is held back and why.
- Choosing a reel's cover plays it in place; only the text opens the note.
- The `Series` menu and a search that finds something are not driven.
