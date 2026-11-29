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
 * A sentence that is a production note, not copy: Metricool scheduling, Drive/local paths, render specs, tracker codes.
 * Only explicit labels and metadata shapes: a bare tool name ("pulling my Metricool numbers"), a workflow arrow
 * ("Gmail trigger → Slack") or a slide reference ("the prompt is on slide 4") is copy and stays. Checked by `npm test`.
 */
export const INTERNAL =
  /\bMetricool(?::| top| audio)|\bFound in Metricool|\bscheduled (?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b|\bDrive:|Drive >|My Drive\/|\b[A-Z]:[\\/]|\bSource(?: folder)?:|\bFolder:|\bFiles:|\bMaster:|\b\d{3,4}x\d{3,4}\b|\b(?:STACK|AGENT|CONNECT)-\d+\b|no-face|\bv\d+ ready\b|autoPublish|catalog 403|house look|\bVoice(?: clone)?:|\bBeats:|\bSave slide\b|\b\d+(?:\.\d+)? s (?:loops?|silent)\b|\b\d+(?:\.\d+)? s\)|, \d+(?:\.\d+)? s\b|\b(?:filmed )?reel row\b|\bnew row\b|\bKeyword:|Final design:|\bCTA:|Declared AI-made|\bScenes:|Masked type|\btwin found|\b[Cc]arousel \d{3,}|[Mm]otion (?:carousel|slides)\b|[Cc]arousel version of|\b(?:house|manrajtalks|nxtlvl)(?: look| version)\b|\bposted \d{1,2} [A-Z][a-z]{2} \d{1,2}:\d{2}\b/;

/** Caption text as copy: drops production-note sentences, the "TikTok caption:" label, hashtags and the comment-keyword CTA. */
export function cleanText(text: string): string {
  if (/^(?:TIKTOK|INSTAGRAM) \(title:/.test(text)) return ""; // the per-network caption copy, a duplicate of the summary
  return text
    .split("\n")
    .map((line) =>
      line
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
  const out = lines.filter((l) => !/^(?:Cover title|Copy file|Best time|Skipped|Not checked|Unverified|Risk):|Metricool:|My Drive\//.test(l.trim()));
  while (out.at(-1)?.trim() === "---") out.pop();
  return out;
}

/** A title written for people, not a file slug like "1460-docs-every-commit-house" or a "(no caption)" placeholder. */
export const isHumanTitle = (t: string) => /[A-Z ]/.test(t) && !/^\d+-|^\(no caption/i.test(t.trim());

/** "VIDEO EDIT" -> "video-edit": the /r/<keyword> short link the comment-keyword DM sends. */
export const keywordSlug = (k: string) => (k.toLowerCase().match(/[a-z0-9]+/g) ?? []).join("-");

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
