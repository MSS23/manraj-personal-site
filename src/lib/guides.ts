import type { Note } from "./note-types.ts";
import { keywordSlug } from "./note-types.ts";

/** A guide groups notes sharing a Notion guideUrl: one resource, possibly with several keywords or formats. */
export type Guide = {
  /** The public Notion page URL for this guide. */
  guideUrl: string;
  /** Human-readable title: the first note's guideTitle or title. */
  title: string;
  /** All comment keywords across the notes (deduplicated). */
  keywords: string[];
  /** The note with the most views (the best reference for this guide). */
  primaryNote: Note;
  /** All notes sharing this guideUrl, newest first. */
  notes: Note[];
  /** Instagram or TikTok links from the primary note. */
  links: { tiktok?: string; instagram?: string };
};

/**
 * Extract unique guides from published notes, grouped by guideUrl. Only published notes with a guideUrl appear.
 * Returns guides sorted by the primary note's views (highest first), then by newest date.
 */
export function getGuides(notes: Note[]): Guide[] {
  const guidesMap = new Map<string, Guide>();

  for (const note of notes) {
    if (!note.guideUrl) continue;

    if (!guidesMap.has(note.guideUrl)) {
      guidesMap.set(note.guideUrl, {
        guideUrl: note.guideUrl,
        title: note.guideTitle || note.title,
        keywords: note.keyword ? [note.keyword] : [],
        primaryNote: note,
        notes: [note],
        links: { tiktok: note.links.tiktok, instagram: note.links.instagram },
      });
    } else {
      const guide = guidesMap.get(note.guideUrl)!;
      guide.notes.push(note);
      if (note.keyword && !guide.keywords.includes(note.keyword)) {
        guide.keywords.push(note.keyword);
      }
      // Update primary note if this one has more views
      if ((note.views ?? 0) > (guide.primaryNote.views ?? 0)) {
        guide.primaryNote = note;
        guide.title = note.guideTitle || note.title;
        guide.links = { tiktok: note.links.tiktok, instagram: note.links.instagram };
      }
    }
  }

  const guides = Array.from(guidesMap.values());
  // Sort by views desc, then date desc
  guides.sort((a, b) => {
    const viewsDiff = (b.primaryNote.views ?? 0) - (a.primaryNote.views ?? 0);
    if (viewsDiff !== 0) return viewsDiff;
    return b.primaryNote.date.localeCompare(a.primaryNote.date);
  });

  return guides;
}

/**
 * Find a guide by keyword (case-insensitive). Returns the first match.
 */
export function getGuideByKeyword(guides: Guide[], keyword: string): Guide | undefined {
  const key = keywordSlug(keyword);
  if (!key) return undefined;
  // guides are already most-viewed first, so the first hit is the one to feature
  return guides.find((g) => g.keywords.some((k) => keywordSlug(k) === key));
}

/**
 * Normalize text to lowercase alphanumeric only.
 */
function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Typo-tolerant keyword search with Damerau-Levenshtein distance and length-scaled thresholds.
 * Matches keywords by exact substring or fuzzy match. Title matching by substring or word boundary only.
 */
export function searchGuides(guides: Guide[], query: string): Guide[] {
  const trimmed = query.trim();
  if (!trimmed) return guides;

  const normalizedQuery = normalize(trimmed);
  
  // Return empty for a query that normalizes to nothing (e.g., "---", "!!!")
  if (!normalizedQuery) return [];

  // Length-scaled threshold: 0 edits for 1-2 chars, 1 for 3-5, 2 for 6+
  const maxDistance = normalizedQuery.length <= 2 ? 0 : normalizedQuery.length <= 5 ? 1 : 2;

  const scored = guides
    .map((guide) => {
      let bestScore = Infinity;

      // Check keywords: exact substring match or fuzzy
      for (const kw of guide.keywords) {
        const normalizedKw = normalize(kw);
        if (normalizedKw.includes(normalizedQuery)) {
          bestScore = 0; // exact substring match
        } else {
          const dist = damerauLevenshteinDistance(normalizedQuery, normalizedKw);
          if (dist < bestScore) bestScore = dist;
        }
      }

      // Check title: substring or word boundary match only (no fuzzy)
      const normalizedTitle = normalize(guide.title);
      const titleWords = guide.title.toLowerCase().split(/\s+/);
      
      if (normalizedTitle.includes(normalizedQuery)) {
        bestScore = Math.min(bestScore, 0);
      } else if (titleWords.some(word => normalize(word).startsWith(normalizedQuery))) {
        bestScore = Math.min(bestScore, 0);
      }

      return { guide, score: bestScore };
    })
    .filter(({ score }) => score <= maxDistance)
    .sort((a, b) => a.score - b.score || (b.guide.primaryNote.views ?? 0) - (a.guide.primaryNote.views ?? 0));

  return scored.map(({ guide }) => guide);
}

/**
 * Damerau-Levenshtein distance for fuzzy string matching (typo tolerance).
 * Allows insertions, deletions, substitutions, and transpositions.
 */
function damerauLevenshteinDistance(a: string, b: string): number {
  const len1 = a.length;
  const len2 = b.length;
  const maxDist = len1 + len2;
  const H: { [key: string]: number } = {};
  const matrix: number[][] = Array.from({ length: len1 + 2 }, () => Array(len2 + 2).fill(0));

  matrix[0][0] = maxDist;
  for (let i = 0; i <= len1; i++) {
    matrix[i + 1][0] = maxDist;
    matrix[i + 1][1] = i;
  }
  for (let j = 0; j <= len2; j++) {
    matrix[0][j + 1] = maxDist;
    matrix[1][j + 1] = j;
  }

  for (let i = 1; i <= len1; i++) {
    let DB = 0;
    for (let j = 1; j <= len2; j++) {
      const k = H[b[j - 1]] || 0;
      const l = DB;
      let cost = 1;
      if (a[i - 1] === b[j - 1]) {
        cost = 0;
        DB = j;
      }

      matrix[i + 1][j + 1] = Math.min(
        matrix[i][j] + cost, // substitution
        matrix[i + 1][j] + 1, // insertion
        matrix[i][j + 1] + 1, // deletion
        matrix[k][l] + (i - k - 1) + 1 + (j - l - 1), // transposition
      );
    }
    H[a[i - 1]] = i;
  }

  return matrix[len1 + 1][len2 + 1];
}
