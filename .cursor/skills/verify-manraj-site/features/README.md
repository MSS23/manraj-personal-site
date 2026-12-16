# manraj-personal-site verification map

This directory is the maintained source for verifying what visitors can do on the site. Read this index, then use the matching feature file as the recipe.

## Baseline preconditions

- `verify.mjs launch` printed `ready:` and `verify.mjs doctor` prints `doctor ok`.
- Never drive a server this skill did not start, and never the live site.

`verify.mjs` is short for `node .cursor/skills/verify-manraj-site/verify.mjs`, run from the repo root.

## Driving conventions

- One command drives a whole feature. The labelled bullets in each file are its steps, in order, with the same names as in the output and the evidence files.
- Each journey runs twice, at 1280 and 390 px, in a fresh browser context.
- Nothing is mutated, so there is nothing to restore.

## Proof and skip reporting

- Report the run id, the feature and its evidence folder.
- Report a step that could not run with the command and the reason. Do not count another entry point as proof of it.

## Features

- [Site search](./site-search.md): the search dialog, by button and keyboard.
- [Guides search](./guides-search.md): finding the guide for a comment keyword.
- [Notes browse](./notes-browse.md): filtering, searching and opening notes.
- [Project index](./project-index.md): from the home page shelf filter to a case study.
- [Keyword links](./keyword-links.md): the `/r/...` links sent in DMs.

Not mapped yet: the contact form (it opens the visitor's email app), the copy-address button, the reel player (TikTok and Instagram embeds), the Hermes demo, image zoom, feeds and social cards.
