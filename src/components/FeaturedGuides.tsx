import Link from "next/link";
import { GuideCard } from "@/components/GuideCard";
import { getGuides, getGuideByKeyword, type Guide } from "@/lib/guides";
import { getNotes } from "@/lib/notes";

/** Featured guides section for the homepage: up to 3 guides (PLUGIN, HERMES, CLAUDE), the same card as /guides. */
export function FeaturedGuides() {
  const guides = getGuides(getNotes());

  // A keyword with no published guide is skipped; with none left the section is not rendered.
  const available = ["PLUGIN", "HERMES", "CLAUDE"]
    .map((keyword) => ({ keyword, guide: getGuideByKeyword(guides, keyword) }))
    .filter((f): f is { keyword: string; guide: Guide } => f.guide !== undefined);

  if (available.length === 0) return null;

  return (
    <section className="section section-s featured-guides">
      <div className="container">
        <div className="section-head">
          <h2>
            Free guides
          </h2>
          <p className="lead">The tools, setup and prompts behind my videos.</p>
        </div>
        <div className="featured-guides-grid">
          {available.map(({ keyword, guide }) => (
            <GuideCard key={keyword} guide={guide} keyword={keyword} as="h3" />
          ))}
        </div>
        <p className="featured-guides-cta">
          <Link href="/guides" className="btn btn-quiet">
            All {guides.length} guides
          </Link>
        </p>
      </div>
    </section>
  );
}
