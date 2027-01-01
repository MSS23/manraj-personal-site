// A hand-written summary only publishes a note if the gate's cleaner leaves it alone and the cover is on disk.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { NOTE_SUMMARIES } from "../src/data/note-summaries.ts";
import { cleanText } from "../src/lib/note-types.ts";

test("every hand-written summary survives cleanText and has a cover file", () => {
  for (const [slug, summary] of Object.entries(NOTE_SUMMARIES)) {
    assert.ok(summary, slug);
    assert.equal(cleanText(summary), summary, slug);
    assert.ok(fs.existsSync(new URL(`../public/notes/${slug}/cover.jpg`, import.meta.url)), slug);
  }
});
