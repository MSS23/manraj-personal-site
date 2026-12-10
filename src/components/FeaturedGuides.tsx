import Link from "next/link";
import { getGuides, getGuideByKeyword, type Guide } from "@/lib/guides";
import { getNotes } from "@/lib/notes";

/** Featured guides section for the homepage: exactly 3 guides (PLUGIN, HERMES, CLAUDE). */
export function FeaturedGuides() {
  const notes = getNotes();
  const guides = getGuides(notes);

  // Find the guides for PLUGIN, HERMES, and CLAUDE keywords (case-insensitive)
  const featured: { keyword: string; guide: Guide | undefined }[] = [
    { keyword: "PLUGIN", guide: getGuideByKeyword(guides, "PLUGIN") },
    { keyword: "HERMES", guide: getGuideByKeyword(guides, "HERMES") },
    { keyword: "CLAUDE", guide: getGuideByKeyword(guides, "CLAUDE") },
  ];

  // Filter out missing guides (graceful fallback)
  const available = featured.filter((f) => f.guide !== undefined) as { keyword: string; guide: Guide }[];

  if (available.length === 0) return null;

  return (
    <section className="section section-s featured-guides">
      <div className="container">
        <div className="section-head">
          <h2>
            Start with these <em>free guides</em>.
          </h2>
          <p className="lead">Comment the keyword on a reel or dive in here. Each guide ends with a prompt to build your own.</p>
        </div>
        <div className="featured-guides-grid">
          {available.map(({ keyword, guide }) => (
            <article key={keyword} className="featured-guide-card">
              <div className="featured-guide-card-body">
                <span className="featured-guide-card-keyword">{keyword}</span>
                <h3 className="featured-guide-card-title">
                  <a href={guide.guideUrl} target="_blank" rel="noopener noreferrer">
                    {guide.title}
                  </a>
                </h3>
                <div className="featured-guide-card-links">
                  <a
                    href={guide.guideUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-quiet"
                    aria-label={`Open ${keyword} guide`}
                  >
                    Open guide
                  </a>
                  <Link href={`/notes/${guide.primaryNote.slug}`} className="featured-guide-card-note-link">
                    Read the note
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="featured-guides-cta">
          <Link href="/guides" className="btn">
            See all guides
          </Link>
        </p>
      </div>
    </section>
  );
}
