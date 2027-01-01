import fs from "node:fs";
import path from "node:path";
import { cleanGuide, cleanText, cleanTitle, draftReason, pickNoteByKeyword, type Note } from "@/lib/note-types";
import { NOTE_SUMMARIES } from "@/data/note-summaries";
import { WORST_NOTES } from "@/data/notes-worst";

export * from "@/lib/note-types";

const DIR = path.join(process.cwd(), "content", "notes");

let cache: Note[] | null = null;

/** Every note, newest first. Read once per build from content/notes/*.json. */
export function getNotes(): Note[] {
  if (cache) return cache;
  if (!fs.existsSync(DIR)) return (cache = []);
  const held: string[] = [];
  const unposted: string[] = [];
  cache = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Note)
    .map((n) => ({ ...n, title: cleanTitle(n.title), hook: n.hook && cleanTitle(n.hook), summary: cleanTitle(cleanText(NOTE_SUMMARIES[n.slug] ?? n.summary ?? "")), body: (n.body ?? []).map(cleanText).filter(Boolean), guide: n.guide && cleanGuide(n.guide) }))
    // publish gate: posted somewhere, a human title, a real summary and a cover file on disk; anything else stays a draft
    .filter((n) => {
      const coverExists = Boolean(n.cover?.startsWith("/") && fs.existsSync(path.join(process.cwd(), "public", n.cover)));
      const reason = draftReason(n, coverExists);
      if (reason) (Object.values(n.links).some(Boolean) ? held : unposted).push(`${n.slug}: ${reason}`);
      return !reason;
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug < b.slug ? 1 : -1));
  // a posted note the gate holds back is named in the build log (once per build worker), so a bad sync can't drop a page silently
  if (held.length)
    console.warn(`[notes] ${cache.length} published, ${unposted.length} unposted drafts, ${held.length} posted but held back:\n  ${held.join("\n  ")}`);
  // dev-only: BREAK_UI=1 next dev adds the break-ui fixtures as /notes/w1…w5
  if (process.env.NODE_ENV !== "production" && process.env.BREAK_UI === "1") cache = [...WORST_NOTES, ...cache];
  return cache;
}

export function getNote(slug: string): Note | undefined {
  return getNotes().find((n) => n.slug === slug);
}

/** The note /r/<keyword> redirects to. Newest match, except START (see pickNoteByKeyword). */
export function getNoteByKeyword(keyword: string): Note | undefined {
  return pickNoteByKeyword(getNotes(), keyword);
}

/** The note that links this Instagram shortcode or TikTok video id: what /r/<keyword>/<post> resolves first. */
export function getNoteByPost(id: string): Note | undefined {
  if (!/^[\w-]{5,}$/.test(id)) return undefined;
  return getNotes().find((n) => [n.links.instagram, n.links.tiktok].some((u) => u && (u.includes(`/${id}/`) || u.endsWith(`/${id}`))));
}

export function getSeries(): string[] {
  const counts = new Map<string, number>();
  for (const n of getNotes()) if (n.series) counts.set(n.series, (counts.get(n.series) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s);
}
