/** Site search (the command palette). Shared by the client and /search.json: no node imports here. */
export type SearchItem = { t: string; h: string; g: "Page" | "Project" | "Guide" | "Note"; k?: string };

/** The palette shows these before /search.json arrives, and if it never does. */
export const PAGES: SearchItem[] = [
  { t: "Home", h: "/", g: "Page" },
  { t: "Portfolio", h: "/portfolio", g: "Page", k: "projects case studies work" },
  { t: "Notes", h: "/notes", g: "Page", k: "reels carousels posts videos" },
  { t: "Guides", h: "/guides", g: "Page", k: "free prompts how to build" },
  { t: "About", h: "/#about", g: "Page", k: "manraj bio" },
  { t: "Newsletter", h: "/#newsletter", g: "Page", k: "substack email subscribe" },
  { t: "Get in touch", h: "/#contact", g: "Page", k: "contact email linkedin" },
];

/** Every word of the query must appear in the title, group or keywords. An empty query lists pages and projects. Title matches rank first; ties keep the index order. */
export function matchItems(items: SearchItem[], query: string, limit = 8): SearchItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return items.filter((i) => i.g === "Page" || i.g === "Project").slice(0, limit);
  const hits: { item: SearchItem; rank: number }[] = [];
  for (const item of items) {
    const title = item.t.toLowerCase();
    const hay = `${title} ${item.g.toLowerCase()} ${(item.k ?? "").toLowerCase()}`;
    if (!words.every((w) => hay.includes(w))) continue;
    hits.push({ item, rank: title.startsWith(words[0]) ? 0 : words.every((w) => title.includes(w)) ? 1 : 2 });
  }
  return hits.sort((a, b) => a.rank - b.rank).slice(0, limit).map((h) => h.item);
}
