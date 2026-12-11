import Link from "next/link";
import type { Guide } from "@/lib/guides";

/**
 * One guide: keywords, title, one button (the guide) and quiet links to where it came from.
 * `keyword` shows that one keyword instead of all of them (the home page features a guide by keyword).
 */
export function GuideCard({ guide, keyword, as: Title = "h2" }: { guide: Guide; keyword?: string; as?: "h2" | "h3" }) {
  const keywords = keyword ? [keyword] : guide.keywords;
  return (
    <article className="guide-card">
      {keywords.length > 0 && (
        <ul className="guide-card-keywords" aria-label="Comment keywords">
          {keywords.map((kw) => (
            <li key={kw} className="guide-card-keyword">
              {kw}
            </li>
          ))}
        </ul>
      )}
      <Title className="guide-card-title">{guide.title}</Title>
      <div className="guide-card-actions">
        <a
          href={guide.guideUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-quiet btn-small"
          aria-label={`Open guide: ${guide.title} (Notion)`}
        >
          Open guide
        </a>
        <Link href={`/notes/${guide.primaryNote.slug}`} className="guide-card-more" aria-label={`Read the note: ${guide.title}`}>
          Read the note
        </Link>
        {guide.links.tiktok && (
          <a href={guide.links.tiktok} target="_blank" rel="noopener noreferrer" className="guide-card-more" aria-label={`TikTok video: ${guide.title}`}>
            TikTok
          </a>
        )}
        {guide.links.instagram && (
          <a href={guide.links.instagram} target="_blank" rel="noopener noreferrer" className="guide-card-more" aria-label={`Instagram video: ${guide.title}`}>
            Instagram
          </a>
        )}
      </div>
    </article>
  );
}
