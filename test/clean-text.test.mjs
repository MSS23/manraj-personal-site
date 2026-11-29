// cleanText is the build-time safety net behind the notes publish gate: it must strip production notes, never copy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanGuide, cleanText } from "../src/lib/note-types.ts";

test("keeps workflow arrows, tool mentions and slide references", () => {
  for (const copy of [
    "Gmail trigger → AI extract → Google Sheets → Slack.",
    "Schedule → pull the numbers → AI writes the summary → email to the team.",
    "Claude does the boring parts: bulk script review, pulling my Metricool numbers into Notion, spotting which hooks perform.",
    "487 average, 325 median, 32 followers (Metricool, 17 Aug to 4 Oct).",
    "Tools: Notion https://www.notion.so · Claude https://claude.ai · Metricool https://metricool.com",
    "The prompt is on slide 4.",
    "Both prompts are on slides 1 and 6, save this for your next block.",
    "It runs every morning at 7:00 and takes 30 s.",
    // PR #4 review: each tripped the old unanchored matcher ("Metricool:", "new row", "Save slide")
    "I use Metricool: it pulls my analytics into Notion.",
    "Gmail trigger → new row in Google Sheets → Slack.",
    "Save slide 4 for the prompt.",
    "Silent videos still work: 38 s is plenty.",
  ])
    assert.equal(cleanText(copy), copy);
});

test("strips scheduling, Drive paths and render specs, keeps the copy around them", () => {
  const cases = [
    ["Metricool: scheduled Fri 13 Nov 11:00 IG + TikTok", ""],
    ["Found in Metricool, was not in the calendar.", ""],
    ["IG booked without a sound (Metricool audio catalog returned 403): add a trending sound by hand.", ""],
    ["Drive: G:/My Drive/06 Content Creation/ManrajTalks/Carousels/1405-ai-in-any-process/", ""],
    ["Master: Drive > Reels for CapCut > ai-and-football > reel.mp4", ""],
    ["Motion slides (7 x 8 s loops, 1080x1350):", ""],
    ["Silent motion reel, 38 s, 6 scenes.", ""],
    ["Carousel 88 (STACK-26), 7 slides, house look.", ""],
    ["v2 ready 2026-10-10 22:26 ·", ""],
    ["Claude edits my reels carousel (The Stack 24, STACK-24).", ""],
    ["Voiced no-face explainer, 43.7 s, his voice clone.", ""],
    ["Motion carousel slides (8 s silent loops, 1080x1350): G:/My Drive/06 Content Creation/x/", ""],
    ["Stop re-prompting. Metricool: scheduled Mon 9 Nov 18:00 IG + TikTok", "Stop re-prompting."],
    ["TikTok caption: AI sorted my inbox. #ai #automation", "AI sorted my inbox."],
    ["Invoices file themselves now. Comment INVOICE and I'll send the workflow.", "Invoices file themselves now."],
  ];
  for (const [input, want] of cases) assert.equal(cleanText(input), want, input);
});

test("strips indented production metadata (spaces, tabs, mixed multiline)", () => {
  const cases = [
    // PR #4 review reproductions
    ["  Metricool: scheduled Fri 13 Nov 11:00 IG + TikTok", ""],
    ["Useful copy.\n  Source: internal production folder", "Useful copy."],
    ["\tMetricool: scheduled Fri 13 Nov 11:00 IG + TikTok", ""],
    ["\t Drive: G:/My Drive/06 Content Creation/x/", ""],
    ["Useful copy.\n\tSource folder: internal\n   Keyword: STACK\nMore copy.", "Useful copy.\nMore copy."],
    ["  Stop re-prompting.\t Metricool: scheduled Mon 9 Nov 18:00 IG + TikTok", "Stop re-prompting."],
    ["  TIKTOK (title: x) caption copy", ""],
    ["  I use Metricool: it pulls my analytics into Notion.", "I use Metricool: it pulls my analytics into Notion."],
    ["\tSave slide 4 for the prompt.\n  Gmail trigger → new row in Google Sheets → Slack.", "Save slide 4 for the prompt.\nGmail trigger → new row in Google Sheets → Slack."],
  ];
  for (const [input, want] of cases) assert.equal(cleanText(input), want, JSON.stringify(input));
});

test("cleanGuide drops production lines only", () => {
  assert.deepEqual(
    cleanGuide(["1. Connect Gmail → Sheets.", "Best time: Fri 11:00 (Metricool)", "2. Schedule with Metricool.", "3. Open Metricool: Planner.", "Skipped: voice", "---"]),
    ["1. Connect Gmail → Sheets.", "2. Schedule with Metricool.", "3. Open Metricool: Planner."],
  );
});
