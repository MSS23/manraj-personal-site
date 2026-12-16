# Project index

The home page lists every project in rows, filtered by shelf. A row opens that project's case study on `/portfolio`.

## Sub-features

- `index-list` shows one row per project.
- `index-shelf` filters the rows by shelf.
- `index-open` opens the case study, expanded and on screen.

## How to get to it (user POV)

- Choose `Work` in the header, or scroll the home page.
- Open a `/portfolio#entry-<project>` link directly.

## Driving it with verify.mjs

Preconditions: `doctor ok`. Run `verify.mjs drive project-index`.

- **Open Work from the menu.** Choose `Work`. The address is `/#work` and the rows match the projects in `/search.json`.
- **Filter by shelf.** Choose `Shipped products`. The number of rows matches the button's count.
- **Open a case study.** Choose `RunLocke`. `/portfolio#entry-runlocke` opens with its heading on screen and its details expanded.

## Gotchas

- The journey names the `Shipped products` shelf and the RunLocke project. If `src/data/projects.ts` renames them, update both here and in `verify.mjs`.
- User counts in the copy are fallback figures here. They say nothing about the live numbers.
- The preview that follows the mouse and the shelf menu on `/portfolio` are not driven.
