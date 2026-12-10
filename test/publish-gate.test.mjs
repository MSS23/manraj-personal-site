// The publish gate decides which notes become pages. Pin the reasons so a refactor cannot silently ship drafts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { draftReason, isHumanTitle, keywordSlug, pickNoteByKeyword, readingTimeMinutes, getRelatedNotes } from "../src/lib/note-types.ts";

const posted = { tiktok: "https://www.tiktok.com/@manrajtalks/video/1" };

test("isHumanTitle accepts real titles and rejects slugs and placeholders", () => {
  assert.equal(isHumanTitle("Black Friday deals, found by an AI agent"), true);
  assert.equal(isHumanTitle("How I use the Meta Muse agent"), true);
  assert.equal(isHumanTitle("1460-docs-every-commit-house"), false);
  assert.equal(isHumanTitle("1490-black-friday-ai-agent"), false);
  assert.equal(isHumanTitle("(no caption)"), false);
  assert.equal(isHumanTitle("(no caption yet)"), false);
});

test("keywordSlug normalises comment keywords", () => {
  assert.equal(keywordSlug("VIDEO EDIT"), "video-edit");
  assert.equal(keywordSlug("  Stack-24 "), "stack-24");
  assert.equal(keywordSlug(""), "");
});

test("pickNoteByKeyword keeps /r/start on the note that owned it before the START cleanup", () => {
  const notes = [
    { slug: "one-ai-tool-30-days-motion", keyword: "START" },
    { slug: "how-to-actually-start-with-ai-3-steps", keyword: "START" },
    { slug: "the-person-behind-the-camera", keyword: "START" },
  ];
  assert.equal(pickNoteByKeyword(notes, "start")?.slug, "how-to-actually-start-with-ai-3-steps");
  assert.equal(pickNoteByKeyword(notes, "START")?.slug, "how-to-actually-start-with-ai-3-steps");
  assert.equal(pickNoteByKeyword([{ slug: "only", keyword: "PLUGIN" }], "plugin")?.slug, "only");
  assert.equal(pickNoteByKeyword(notes, ""), undefined);
});

test("draftReason names each hold-back cause and publishes a complete note", () => {
  const ok = { title: "A real title", summary: "A real summary.", cover: "/assets/og-image.png", links: posted };
  assert.equal(draftReason(ok, true), null);
  assert.equal(draftReason({ ...ok, links: {} }, true), "no post link");
  assert.equal(draftReason({ ...ok, title: "1460-docs-every-commit-house" }, true), 'slug or placeholder title "1460-docs-every-commit-house"');
  assert.equal(draftReason({ ...ok, summary: "" }, true), "no summary (blank, or only production notes)");
  assert.equal(draftReason({ ...ok, summary: "A real title" }, true), "summary is the title");
  assert.equal(draftReason({ ...ok, cover: null }, false), "no cover file (none)");
  assert.equal(draftReason({ ...ok, cover: "relative.jpg" }, false), "no cover file (relative.jpg)");
  assert.equal(draftReason(ok, false), "no cover file (/assets/og-image.png)");
});

test("readingTimeMinutes is at least one and scales with word count", () => {
  const short = { title: "Title", hook: null, summary: "One two three.", body: [], guide: null };
  assert.equal(readingTimeMinutes(short), 1);
  const words = Array.from({ length: 400 }, (_, i) => `word${i}`).join(" ");
  const long = { title: "Title", hook: "", summary: "", body: [words], guide: [] };
  assert.equal(readingTimeMinutes(long), 2);
});

test("getRelatedNotes prefers the same series, then pillar and tags, then newest", () => {
  const base = { kind: "reel", tags: [], date: "2026-01-01", summary: "s", body: [], slides: [], links: posted };
  const current = { ...base, slug: "a", title: "A", series: "The Stack", pillar: "Agents", tags: ["claude"], date: "2026-02-01" };
  const seriesMate = { ...base, slug: "b", title: "B", series: "The Stack", pillar: "Other", tags: [], date: "2026-01-20" };
  const pillarMate = { ...base, slug: "c", title: "C", series: "Elsewhere", pillar: "Agents", tags: ["n8n"], date: "2026-01-15" };
  const tagMate = { ...base, slug: "d", title: "D", series: null, pillar: "Writing", tags: ["claude"], date: "2026-01-10" };
  const newestUnrelated = { ...base, slug: "e", title: "E", series: "Unrelated", pillar: "Life", tags: ["padel"], date: "2026-03-01" };
  const olderUnrelated = { ...base, slug: "f", title: "F", series: "Unrelated", pillar: "Life", tags: [], date: "2025-01-01" };

  const related = getRelatedNotes(current, [current, newestUnrelated, tagMate, olderUnrelated, seriesMate, pillarMate], 3);
  assert.deepEqual(related.map((n) => n.slug), ["b", "c", "d"]);
});

test("series matches outrank any number of shared tags", () => {
  const current = { slug: "current", series: "Series", pillar: "AI", kind: "reel", tags: ["a", "b", "c", "d", "e"], date: "2026-01-01" };
  const seriesMate = { ...current, slug: "series", pillar: "Other", tags: [] };
  const tagMate = { ...current, slug: "tags", series: "Other", date: "2026-02-01" };
  assert.deepEqual(getRelatedNotes(current, [current, tagMate, seriesMate], 1).map((n) => n.slug), ["series"]);
});

test("unrelated fallback is newest across formats and respects empty results and limits", () => {
  const current = { slug: "current", kind: "reel", tags: [], date: "2026-01-01" };
  const older = { ...current, slug: "older" };
  const newest = { ...current, slug: "newest", kind: "carousel", date: "2026-02-01" };
  const notes = [current, older, newest];
  assert.deepEqual(getRelatedNotes(current, notes).map((n) => n.slug), ["newest", "older"]);
  assert.deepEqual(getRelatedNotes(current, notes, 0), []);
  assert.deepEqual(getRelatedNotes(current, [current]), []);
});
