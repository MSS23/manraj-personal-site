import type { Metadata } from "next";
import Link from "next/link";
import { Colophon } from "@/components/Colophon";
import { SelectedProjects } from "@/components/SelectedProjects";
import { FollowRow } from "@/components/FollowRow";
import { Masthead } from "@/components/Masthead";
import { ShelfNav } from "@/components/ShelfNav";
import { NoteCard } from "@/components/NoteCard";
import { ProjectEntry } from "@/components/ProjectEntry";
import { bucketOrder, buckets, projects } from "@/data/projects";
import { describeNotes, getNotes } from "@/lib/notes";
import { liveStats, withLive } from "@/lib/live";

export const metadata: Metadata = {
  title: "Portfolio · Manraj Sidhu",
  description:
    "The projects and the posts in one place, and where to follow along on Instagram, TikTok and LinkedIn.",
  alternates: { canonical: "https://www.manrajssidhu.com/portfolio" },
  openGraph: {
    title: "Portfolio · Manraj Sidhu",
    description: "What I've built and what I post, in one place.",
    url: "https://www.manrajssidhu.com/portfolio",
    type: "website",
  },
};

export default async function PortfolioPage() {
  const live = await liveStats();
  const notes = getNotes();
  const latest = notes.slice(0, 4);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Masthead />
      <main id="main" className="notes-page">
        <section className="container notes-head" id="portfolio">
          <h1>Projects</h1>
          <p className="lead">Three projects I use myself. Pick one to see how it works.</p>
        </section>
        <SelectedProjects />

        <section className="container section folio-section" id="projects" aria-labelledby="projects-h">
          <div className="section-head is-stacked">
            <h2 id="projects-h">All projects</h2>
          </div>
          <ShelfNav shelves={bucketOrder.map((id) => ({ id: `shelf-${id}`, title: buckets[id].title, count: projects.filter((x) => x.bucket === id).length }))} />
          {bucketOrder.map((bucketId) => {
            const bucket = buckets[bucketId];
            const items = projects.filter((p) => p.bucket === bucketId);
            return (
              <div key={bucketId} className="work-bucket" id={`shelf-${bucketId}`}>
                <header className="work-bucket-head">
                  <div className="work-bucket-row">
                    <p className="work-bucket-index" aria-hidden="true">{bucket.index}</p>
                    <h3 className="work-bucket-kicker">{bucket.title}</h3>
                    <p className="work-bucket-count" aria-hidden="true">{items.length} project{items.length === 1 ? "" : "s"}</p>
                  </div>
                </header>
                <ol className="works">
                  {items.map((p) => (
                    <ProjectEntry key={p.id} project={withLive(p, live)} />
                  ))}
                </ol>
              </div>
            );
          })}
        </section>

        <section className="container section folio-section" id="content" aria-labelledby="content-h">
          <div className="section-head">
            <h2 id="content-h">Latest notes</h2>
            <p className="lead">{describeNotes(notes)} about the tools and ideas behind my projects.</p>
          </div>
          <div className="notes-grid">
            {latest.map((n) => (
              <NoteCard key={n.slug} note={n} />
            ))}
          </div>
          <p className="notes-all">
            <Link href="/notes" className="btn btn-quiet">
              All {notes.length} notes
            </Link>
          </p>
        </section>

        <section className="container section folio-section" id="elsewhere" aria-labelledby="elsewhere-h">
          <div className="section-head is-stacked">
            <h2 id="elsewhere-h">Find me online</h2>
          </div>
          <FollowRow />
        </section>
      </main>
      <Colophon />
    </>
  );
}
