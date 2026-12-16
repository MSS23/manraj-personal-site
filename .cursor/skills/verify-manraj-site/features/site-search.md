# Site search

A dialog on every page that finds pages, projects, guides and notes, and opens the chosen one.

## Sub-features

- `search-open` opens the dialog with the cursor in the box.
- `search-toggle` closes and reopens it from the keyboard.
- `search-match` narrows the list as you type.
- `search-empty` says when nothing matches.
- `search-go` opens the selected result.

## How to get to it (user POV)

- Choose the `Search` button in the header (an icon on small screens).
- Press `/` when not typing in a field.
- Press `Ctrl+K` or `Cmd+K`.

## Driving it with verify.mjs

Preconditions: `doctor ok`. Run `verify.mjs drive site-search`.

- **Open with the button.** Choose `Search the site` on the home page. The dialog opens with focus in its box and lists 8 pages and projects.
- **Close and reopen with the keyboard.** Press `Escape`, `/`, then `Ctrl+K` twice. The dialog closes, opens with an empty box, closes and opens.
- **No match.** Type `zzqqxx`. `Nothing matches` appears and the list is empty.
- **Find a project.** Type `vgc mcp`. The selected result is `VGC MCP`.
- **Open it with Enter.** Press `Enter`. The dialog closes and `/portfolio#entry-mcp` shows that project's heading on screen.

## Gotchas

- Results come from `/search.json`, fetched on first open. Until it arrives the list holds only six pages, so a project can briefly look missing.
- Guide results open Notion in a new tab. The journey does not follow them.
- The button is hidden on screens up to 21.5rem (about 344 px) wide.
- Arrow keys, the backdrop click and `Cmd+K` are not driven.
