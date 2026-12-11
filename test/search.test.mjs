import assert from "node:assert/strict";
import { test } from "node:test";
import { matchItems, PAGES } from "../src/lib/search.ts";

const items = [
  ...PAGES,
  { t: "VGC MCP", h: "/portfolio#entry-mcp", g: "Project", k: "Agents and MCP servers Live" },
  { t: "How I use Claude routines", h: "/notes/routines", g: "Note", k: "claude agents" },
  { t: "Claude Code setup", h: "/notes/setup", g: "Note", k: "tools" },
];

test("empty query lists pages and projects only", () => {
  const out = matchItems(items, "  ", 20);
  assert.equal(out.length, PAGES.length + 1);
  assert.ok(out.every((i) => i.g !== "Note"));
});

test("every word must match, across title and keywords", () => {
  assert.deepEqual(matchItems(items, "claude agents").map((i) => i.h), ["/notes/routines"]);
  assert.deepEqual(matchItems(items, "nothing here"), []);
});

test("a title that starts with the query ranks first", () => {
  assert.equal(matchItems(items, "claude")[0].h, "/notes/setup");
});

test("the group name is searchable and the limit holds", () => {
  assert.equal(matchItems(items, "project")[0].t, "Portfolio"); // keyword hit on a page
  assert.equal(matchItems(items, "page", 3).length, 3);
});
