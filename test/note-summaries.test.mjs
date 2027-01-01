// A hand-written summary only publishes a note if the gate's cleaner leaves it alone and the cover is on disk.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { NOTE_SUMMARIES } from "../src/data/note-summaries.ts";
import { cleanGuide, cleanText, cleanTitle } from "../src/lib/note-types.ts";

test("every hand-written summary survives cleanText and has a cover file", () => {
  for (const [slug, summary] of Object.entries(NOTE_SUMMARIES)) {
    assert.ok(summary, slug);
    assert.equal(cleanText(summary), summary, slug);
    assert.ok(fs.existsSync(new URL(`../public/notes/${slug}/cover.jpg`, import.meta.url)), slug);
  }
});

test("cleanTitle drops a trailing production tag and keeps ordinary brackets", () => {
  assert.equal(cleanTitle("Claude beyond code · 3 ways (carousel 1167)"), "Claude beyond code · 3 ways");
  assert.equal(cleanTitle("It edits my reels (AGENT-16 carousel, 76-hermes-edits-reels-house)"), "It edits my reels");
  assert.equal(cleanTitle("I've started using Grokbot for reels. (on screen: AI competitor research)"), "I've started using Grokbot for reels.");
  for (const t of ["How to actually start with AI (3 steps)", "Make slides everyone can read (carousel accessibility)"]) assert.equal(cleanTitle(t), t);
});

test("cleanGuide drops the carousel versions line and keeps copy about versions", () => {
  const keep = "Versions: keep the old file until the new one works.";
  assert.deepEqual(cleanGuide(["Versions: 1490-a (house, 7 slides) and 1491-b. Source reel row: a.", keep]), [keep]);
});
