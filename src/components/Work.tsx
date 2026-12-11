import Link from "next/link";
import { WorkIndex } from "./WorkIndex";
import { bucketOrder, buckets, countWord, projects } from "@/data/projects";
import { withLive, type Live } from "@/lib/live";

/** Every project as an index row; the full case studies are on /portfolio. */
export function Work({ live }: { live: Live }) {
  const rows = projects.map((p) => withLive(p, live)).map((p) => ({
    id: p.id,
    folio: p.folio,
    title: p.title,
    shelf: p.bucket,
    shelfTitle: buckets[p.bucket].title,
    tag: p.tag,
    result: p.result,
    img: p.lead && { src: p.lead.src, alt: p.lead.alt },
  }));
  const shelves = bucketOrder.map((id) => ({ id, title: buckets[id].title, count: projects.filter((p) => p.bucket === id).length }));
  return (
    <section id="work" className="section">
      <div className="container">
        <div className="section-head">
          <h2>
            {countWord(projects.length)} projects, <em>{countWord(bucketOrder.length).toLowerCase()} shelves</em>.
          </h2>
          <p className="lead">Filter by shelf. Each row opens into its case study on the portfolio.</p>
        </div>
        <WorkIndex rows={rows} shelves={shelves} />
        <p className="index-foot">
          <Link href="/portfolio" className="btn btn-quiet">
            See all {projects.length} projects
          </Link>
        </p>
      </div>
    </section>
  );
}
