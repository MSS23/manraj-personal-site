/** Shared between server and client components: no node imports here. */
export type NoteKind = "carousel" | "reel" | "motion" | "newsletter";

export const KIND_LABEL: Record<NoteKind, string> = { carousel: "Carousel", reel: "Reel", motion: "Motion reel", newsletter: "Newsletter" };

/** Reels and motion reels: video posts that play in place. */
export const isVideo = (kind: NoteKind) => kind === "reel" || kind === "motion";

export type Note = {
  slug: string;
  title: string;
  kind: NoteKind;
  date: string; // ISO date
  series?: string | null;
  episode?: string | null;
  pillar?: string | null;
  hook?: string | null;
  keyword?: string | null;
  guide?: string[] | null; // "How to build it": the steps the comment keyword unlocks (site.py: captions.txt GUIDE: or the Notion row body)
  guideUrl?: string | null; // the same guide as a standalone public Notion page (guides.py public_page), sendable on its own
  guideTitle?: string | null; // human-readable title for the guide (defaults to the note title when missing)
  summary: string;
  body: string[];
  tags: string[];
  links: { tiktok?: string; instagram?: string; substack?: string; linkedin?: string };
  slides: string[];
  cover?: string | null;
  views?: number | null;
  style?: string;
};

/** "33 reels and 2 carousels": kinds with a count, biggest first. */
export function describeNotes(notes: Pick<Note, "kind">[]): string {
  const counts = new Map<NoteKind, number>();
  for (const n of notes) counts.set(n.kind, (counts.get(n.kind) ?? 0) + 1);
  const parts = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k, c]) => `${c} ${KIND_LABEL[k].toLowerCase()}${c === 1 ? "" : "s"}`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : (parts[0] ?? "");
}

export function formatDate(iso: string): string {
  return new Date(iso + (iso.length === 10 ? "T12:00:00Z" : "")).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** The public Notion page with every pack (prompts, blueprints, checklists, setups): where a note sends people instead of "comment X". */
export const RESOURCES_URL = "https://manraj-sidhu.notion.site/3f10d01124e481fa9ecce9c83cfd0232";

/** Caption text without its comment-keyword call to action: on the site the resources are one click away, not a DM. */
export function stripCta(text: string): string {
  return text
    .replace(/(?:^|(?<=[.!?]\s+))Comment\s+["\u201c']?[A-Z]+(?: [A-Z]+)*["\u201d']?[^.!?\n]*[.!?]?\s*/g, "")
    .trim();
}

/**
 * A sentence that is a production note, not copy: Metricool scheduling, Drive paths, render specs, tracker codes.
 * Labels count only at the start of a sentence ("Drive: ...", "Metricool: scheduled ..."), plus two structured shapes
 * anywhere: a Drive path ("G:/My Drive/") and a tracker code in brackets ("(STACK-26)"). Mid-sentence tool names
 * ("I use Metricool: it ..."), workflow arrows ("new row in Sheets") and slide references ("Save slide 4") stay. Checked by `npm test`.
 */
const LABEL = [
  /Metricool: scheduled\b/, /Found in Metricool\b/,
  /(?:Drive|Master|Source(?: folder)?|Folder|Files|Keyword|CTA|Final design|Scenes|Beats|Voice(?: clone)?):/,
  /Save slide =/, /\(?-? ?Masked type\)?$/, /Motion (?:carousel|slides)\b/, /(?:Second TikTok )?[Cc]arousel version of\b/,
  /Carousel \d{2,}(?::| \()/, /Agent Notes carousel #\d+/, /(?:Silent|Voiced) (?:\d+ s )?(?:no-face|motion) (?:reel|explainer)\b/,
  /v\d+ ready \d{4}-\d{2}-\d{2}/, /No Instagram twin found/, /Same topic as the filmed reel row/, /Declared AI-made/,
  /house version posts/, /IG booked without a sound/, /TikTok is a push-notification post/,
];
const SHAPE = [/\((?:[^()]*, )?(?:STACK|AGENT|CONNECT)-\d+\b[^()]*\)/, /\b[A-Z]:[\\/]My Drive[\\/]/];
export const INTERNAL = new RegExp(`^(?:${LABEL.map((r) => r.source).join("|")})|${SHAPE.map((r) => r.source).join("|")}`);

/** Caption text as copy: drops production-note sentences, the "TikTok caption:" label, hashtags and the comment-keyword CTA. */
export function cleanText(text: string): string {
  if (/^\s*(?:TIKTOK|INSTAGRAM) \(title:/.test(text)) return ""; // the per-network caption copy, a duplicate of the summary
  return text
    .split("\n")
    .map((line) =>
      line
        .trim() // indented metadata ("  Source: ...", "\tMetricool: ...") must still hit the sentence-start labels
        .replace(/^TikTok caption:\s*/i, "")
        .replace(/(?:\s*#[\p{L}\p{N}_]+)+\s*$/u, "")
        .split(/(?<=[.!?])\s+/)
        .filter((s) => !INTERNAL.test(s))
        .join(" "),
    )
    .map(stripCta)
    .filter(Boolean)
    .join("\n")
    .trim();
}

/** Guide lines without production notes (cover title, copy file, best time) or the writer's own "Skipped:/Not checked:" footnote. */
export function cleanGuide(lines: string[]): string[] {
  const out = lines.filter((l) => !/^(?:(?:Cover title|Copy file|Best time|Skipped|Not checked|Unverified|Risk):|Metricool: scheduled\b)|\b[A-Z]:[\\/]My Drive[\\/]/.test(l.trim()));
  while (out.at(-1)?.trim() === "---") out.pop();
  return out;
}

/** A title written for people, not a file slug like "1460-docs-every-commit-house" or a "(no caption)" placeholder. */
export const isHumanTitle = (t: string) => /[A-Z ]/.test(t) && !/^\d+-|^\(no caption/i.test(t.trim());

/** Why a cleaned note stays a draft, or null when it publishes. `coverExists` is whether the cover file is on disk under public/. */
export function draftReason(
  n: Pick<Note, "title" | "summary" | "cover" | "links">,
  coverExists: boolean,
): string | null {
  if (!Object.values(n.links).some(Boolean)) return "no post link";
  if (!isHumanTitle(n.title)) return `slug or placeholder title "${n.title}"`;
  if (!n.summary) return "no summary (blank, or only production notes)";
  if (n.summary === n.title) return "summary is the title";
  if (!n.cover?.startsWith("/") || !coverExists) return `no cover file (${n.cover ?? "none"})`;
  return null;
}

/** Whole minutes to read the title, hook, body and guide; always at least 1. */
export function readingTimeMinutes(note: Pick<Note, "title" | "hook" | "summary" | "body" | "guide">): number {
  const text = [note.title, note.hook, note.summary, ...(note.body ?? []), ...(note.guide ?? [])].filter(Boolean).join(" ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Related notes: same series first, then shared pillar or tags, then newest. */
export function getRelatedNotes(
  note: Pick<Note, "slug" | "series" | "pillar" | "kind" | "tags" | "date">,
  notes: Note[],
  limit = 3,
): Note[] {
  const others = notes.filter((n) => n.slug !== note.slug);
  const tagSet = new Set(note.tags);
  const scored = others.map((n) => {
    let score = 0;
    if (note.pillar && n.pillar === note.pillar) score += 2;
    for (const t of n.tags) if (tagSet.has(t)) score += 1;
    return { n, score, sameSeries: Number(Boolean(note.series && n.series === note.series)) };
  });
  scored.sort((a, b) => b.sameSeries - a.sameSeries || b.score - a.score || b.n.date.localeCompare(a.n.date) || b.n.slug.localeCompare(a.n.slug));
  return scored.slice(0, Math.max(0, limit)).map(({ n }) => n);
}

/** "VIDEO EDIT" -> "video-edit": the /r/<keyword> short link the comment-keyword DM sends. */
export const keywordSlug = (k: string) => (k.toLowerCase().match(/[a-z0-9]+/g) ?? []).join("-");

/**
 * The note /r/<keyword> opens, from a newest-first list.
 * START stays on how-to-actually-start-with-ai-3-steps: one-ai-tool-30-days-motion used to store
 * "START (auto-DM: starter prompt template)", so its slug did not match /r/start. Cleaning that
 * keyword to START must not steal the bare short link. /r/start/<post> still matches the post id first.
 */
export function pickNoteByKeyword<T extends { slug: string; keyword?: string | null }>(notes: T[], keyword: string): T | undefined {
  const key = keywordSlug(keyword);
  if (!key) return undefined;
  const matches = notes.filter((n) => n.keyword && keywordSlug(n.keyword) === key);
  if (key === "start") {
    const kept = matches.find((n) => n.slug === "how-to-actually-start-with-ai-3-steps");
    if (kept) return kept;
  }
  return matches[0];
}

/** TikTok video id from a post URL, for the embed player. */
export function tiktokId(url?: string): string | undefined {
  return url?.match(/\/video\/(\d+)/)?.[1];
}

/** Instagram shortcode from a reel or post URL. */
export function instagramId(url?: string): string | undefined {
  return url?.match(/\/(?:reel|reels|p)\/([\w-]+)/)?.[1];
}

/** The player for a video note: TikTok when it is there (plays without a login), else Instagram. */
export function reelEmbed(links: Note["links"]): { src: string; name: "TikTok" | "Instagram"; url: string } | undefined {
  const tt = tiktokId(links.tiktok);
  if (tt && links.tiktok) return { src: `https://www.tiktok.com/player/v1/${tt}?autoplay=1&muted=0`, name: "TikTok", url: links.tiktok };
  const ig = instagramId(links.instagram);
  if (ig && links.instagram) return { src: `https://www.instagram.com/p/${ig}/embed/`, name: "Instagram", url: links.instagram };
  return undefined;
}
