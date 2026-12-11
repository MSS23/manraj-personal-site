import { buckets, projects } from "@/data/projects";
import { getGuides } from "@/lib/guides";
import { getNotes } from "@/lib/notes";
import { PAGES, type SearchItem } from "@/lib/search";

export const dynamic = "force-static";

/** The command palette's index, fetched the first time it opens: pages, projects, guides, then every published note. */
export function GET() {
  const notes = getNotes();
  const items: SearchItem[] = [
    ...PAGES,
    ...projects.map((p): SearchItem => ({ t: p.title, h: `/portfolio#${p.id}`, g: "Project", k: `${buckets[p.bucket].title} ${p.tag}` })),
    ...getGuides(notes).map((g): SearchItem => ({ t: g.title, h: g.guideUrl, g: "Guide", k: g.keywords.join(" ") })),
    ...notes.map((n): SearchItem => ({ t: n.title, h: `/notes/${n.slug}`, g: "Note", k: [n.series, n.pillar, n.keyword, ...n.tags].filter(Boolean).join(" ") })),
  ];
  return Response.json(items);
}
