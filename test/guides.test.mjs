// Tests for the guides feature: guide grouping, search, featured fallback, and duplicate keywords.
import { test } from "node:test";
import assert from "node:assert/strict";
import { getGuides, getGuideByKeyword, searchGuides } from "../src/lib/guides.ts";

const makeNote = (slug, keyword, guideUrl, views = 0, date = "2026-01-01") => ({
  slug,
  title: `${slug} title`,
  kind: "reel",
  date,
  keyword,
  guideUrl,
  summary: "Summary",
  body: [],
  tags: [],
  links: { tiktok: "https://tiktok.com/@test/video/1" },
  slides: [],
  cover: "/cover.jpg",
  views,
});

test("getGuides groups notes by guideUrl and excludes notes without guideUrl", () => {
  const notes = [
    makeNote("a", "PLUGIN", "https://notion.so/plugin-guide", 100),
    makeNote("b", "PLUGIN", "https://notion.so/plugin-guide", 200), // same guide, more views
    makeNote("c", "HERMES", "https://notion.so/hermes-guide", 50),
    makeNote("d", null, null, 300), // no keyword or guide
    makeNote("e", "OTHER", null, 150), // keyword but no guide
  ];

  const guides = getGuides(notes);
  assert.equal(guides.length, 2);
  
  // Check plugin guide (should use note b as primary due to higher views)
  const plugin = guides.find(g => g.guideUrl === "https://notion.so/plugin-guide");
  assert.ok(plugin);
  assert.equal(plugin.title, "b title");
  assert.equal(plugin.primaryNote.slug, "b");
  assert.deepEqual(plugin.keywords, ["PLUGIN"]);
  assert.equal(plugin.notes.length, 2);

  // Check hermes guide
  const hermes = guides.find(g => g.guideUrl === "https://notion.so/hermes-guide");
  assert.ok(hermes);
  assert.equal(hermes.primaryNote.slug, "c");
});

test("getGuides merges keywords when multiple notes share a guide", () => {
  const notes = [
    makeNote("a", "PLUGIN", "https://notion.so/guide", 100),
    makeNote("b", "CLAUDE", "https://notion.so/guide", 50),
    makeNote("c", "PLUGIN", "https://notion.so/guide", 75), // duplicate keyword
  ];

  const guides = getGuides(notes);
  assert.equal(guides.length, 1);
  assert.deepEqual(guides[0].keywords, ["PLUGIN", "CLAUDE"]); // no duplicate PLUGIN
  assert.equal(guides[0].notes.length, 3);
});

test("getGuides sorts by views desc, then date desc", () => {
  const notes = [
    makeNote("low", "A", "https://notion.so/a", 10, "2026-01-01"),
    makeNote("high", "B", "https://notion.so/b", 100, "2026-01-01"),
    makeNote("mid", "C", "https://notion.so/c", 50, "2026-01-01"),
    makeNote("tie-old", "D", "https://notion.so/d", 50, "2025-12-01"),
    makeNote("tie-new", "E", "https://notion.so/e", 50, "2026-02-01"),
  ];

  const guides = getGuides(notes);
  assert.equal(guides[0].primaryNote.slug, "high"); // 100 views
  assert.equal(guides[1].primaryNote.slug, "tie-new"); // 50 views, newer
  assert.equal(guides[2].primaryNote.slug, "mid"); // 50 views, middle date
  assert.equal(guides[3].primaryNote.slug, "tie-old"); // 50 views, older
  assert.equal(guides[4].primaryNote.slug, "low"); // 10 views
});

test("searchGuides matches by exact substring (case-insensitive, ignoring spaces/hyphens)", () => {
  const notes = [
    makeNote("a", "PLUGIN", "https://notion.so/a", 100),
    makeNote("b", "VIDEO EDIT", "https://notion.so/b", 50),
    makeNote("c", "START", "https://notion.so/c", 75),
  ];
  const guides = getGuides(notes);

  // Exact match
  const plugin = searchGuides(guides, "plugin");
  assert.equal(plugin.length, 1);
  assert.equal(plugin[0].keywords[0], "PLUGIN");

  // Substring match
  const video = searchGuides(guides, "video");
  assert.equal(video.length, 1);
  assert.equal(video[0].keywords[0], "VIDEO EDIT");

  // Case insensitive
  const start = searchGuides(guides, "StArT");
  assert.equal(start.length, 1);
  assert.equal(start[0].keywords[0], "START");

  // Space/hyphen insensitive
  const videoEdit = searchGuides(guides, "videoedit");
  assert.equal(videoEdit.length, 1);
  assert.equal(videoEdit[0].keywords[0], "VIDEO EDIT");
});

test("searchGuides tolerates typos with length-scaled thresholds", () => {
  const notes = [
    makeNote("a", "PLUGIN", "https://notion.so/a", 100),
    makeNote("b", "HERMES", "https://notion.so/b", 50),
  ];
  const guides = getGuides(notes);

  // 1 edit within threshold (6+ chars allows 2 edits)
  const pluggin = searchGuides(guides, "pluggin");
  assert.equal(pluggin.length, 1);
  assert.equal(pluggin[0].keywords[0], "PLUGIN");

  // 1 edit with transposition
  const plguin = searchGuides(guides, "plguin");
  assert.equal(plguin.length, 1);
  assert.equal(plguin[0].keywords[0], "PLUGIN");

  // 1 edit within threshold (6+ chars allows 2 edits)
  const hermez = searchGuides(guides, "hermez");
  assert.equal(hermez.length, 1);
  assert.equal(hermez[0].keywords[0], "HERMES");

  // Too many edits for length
  const xyz = searchGuides(guides, "xyz");
  assert.equal(xyz.length, 0);
});

test("searchGuides rejects false positives from loose matching", () => {
  const notes = [
    makeNote("a", "APK", "https://notion.so/a", 100),
    makeNote("b", "ASK", "https://notion.so/b", 90),
    makeNote("c", "GLOBE", "https://notion.so/c", 80),
    makeNote("d", "DEMO", "https://notion.so/d", 70),
    makeNote("e", "DEALS", "https://notion.so/e", 60),
  ];
  const guides = getGuides(notes);

  // 'xyz' should not match APK/ASK (too many edits)
  assert.equal(searchGuides(guides, "xyz").length, 0);

  // 'claue' should not match GLOBE (too many edits)
  assert.equal(searchGuides(guides, "claue").length, 0);

  // 'deals' should not match DEMO (too many edits)
  const dealsResults = searchGuides(guides, "deals");
  assert.equal(dealsResults.length, 1);
  assert.equal(dealsResults[0].keywords[0], "DEALS"); // exact match only

  // '---' normalizes to empty, returns []
  assert.equal(searchGuides(guides, "---").length, 0);

  // '!!!' normalizes to empty, returns []
  assert.equal(searchGuides(guides, "!!!").length, 0);
});

test("searchGuides searches both keywords and titles", () => {
  const notes = [
    makeNote("a", "PLUGIN", "https://notion.so/a", 100),
  ];
  notes[0].title = "Claude plugins stopped broken PRs";
  const guides = getGuides(notes);

  // Match in keyword
  const byKeyword = searchGuides(guides, "plugin");
  assert.equal(byKeyword.length, 1);

  // Match in title
  const byTitle = searchGuides(guides, "Claude");
  assert.equal(byTitle.length, 1);
  
  const byTitle2 = searchGuides(guides, "broken");
  assert.equal(byTitle2.length, 1);
});

test("searchGuides returns all guides when query is empty", () => {
  const notes = [
    makeNote("a", "PLUGIN", "https://notion.so/a", 100),
    makeNote("b", "HERMES", "https://notion.so/b", 50),
  ];
  const guides = getGuides(notes);

  const all = searchGuides(guides, "");
  assert.equal(all.length, 2);
  
  const whitespace = searchGuides(guides, "   ");
  assert.equal(whitespace.length, 2);
});

test("searchGuides scores exact matches higher than typo matches", () => {
  const notes = [
    makeNote("a", "PLUG", "https://notion.so/a", 50), // 1 edit from "plugin"
    makeNote("b", "PLUGIN", "https://notion.so/b", 10), // exact substring match
  ];
  const guides = getGuides(notes);

  const results = searchGuides(guides, "plugin");
  // PLUGIN should come first (exact substring) despite lower views
  assert.equal(results[0].keywords[0], "PLUGIN");
  assert.equal(results[1].keywords[0], "PLUG");
});

test("getGuideByKeyword is case-insensitive and picks the most-viewed guide", () => {
  const notes = [
    makeNote("low", "PLUGIN", "https://notion.so/low", 10),
    makeNote("high", "plugin", "https://notion.so/high", 500),
  ];
  const guides = getGuides(notes);
  assert.equal(getGuideByKeyword(guides, "Plugin")?.primaryNote.slug, "high");
  assert.equal(getGuideByKeyword(guides, ""), undefined);
});

test("featured guides fallback: missing guides are filtered out gracefully", () => {
  const notes = [
    makeNote("a", "PLUGIN", "https://notion.so/a", 100),
    // HERMES and CLAUDE missing
  ];
  const guides = getGuides(notes);

  const featured = ["PLUGIN", "HERMES", "CLAUDE"]
    .map(kw => ({ keyword: kw, guide: guides.find(g => g.keywords.includes(kw)) }))
    .filter(f => f.guide !== undefined);

  assert.equal(featured.length, 1);
  assert.equal(featured[0].keyword, "PLUGIN");
});

test("duplicate keywords across different guides are preserved", () => {
  // Edge case: same keyword used for two different guides
  const notes = [
    makeNote("a", "TRAVEL APP", "https://notion.so/guide-1", 100),
    makeNote("b", "TRAVEL APP", "https://notion.so/guide-2", 50),
  ];
  const guides = getGuides(notes);

  assert.equal(guides.length, 2);
  assert.equal(guides[0].keywords[0], "TRAVEL APP");
  assert.equal(guides[1].keywords[0], "TRAVEL APP");
});
