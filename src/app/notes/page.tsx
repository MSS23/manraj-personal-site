import type { Metadata } from "next";
import { Colophon } from "@/components/Colophon";
import { FollowRow } from "@/components/FollowRow";
import { Masthead } from "@/components/Masthead";
import { NotesGrid } from "@/components/NotesGrid";
import { getNotes, getSeries } from "@/lib/notes";

export const metadata: Metadata = {
  title: "Notes · Manraj Sidhu",
  description: "Every reel and post I've put out about building with AI, in one place. Watch them here and follow along on TikTok and Instagram.",
  alternates: { canonical: "https://www.manrajssidhu.com/notes", types: { "application/rss+xml": "https://www.manrajssidhu.com/feed.xml" } },
  openGraph: {
    title: "Notes · Manraj Sidhu",
    description: "Every reel and post I've put out about building with AI, in one place.",
    url: "https://www.manrajssidhu.com/notes",
    type: "website",
  },
};

export default function NotesPage() {
  const notes = getNotes();
  const series = getSeries();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Masthead />
      <main id="main" className="notes-page">
        <section className="container notes-head" id="notes">
          <h1>Notes</h1>
          <p className="lead">
            AI experiments, app development and travel.{" "}
            <a href="/feed.xml">RSS feed</a>.
          </p>
        </section>
        <section className="container notes-body" aria-label="All notes">
          <NotesGrid notes={notes} series={series} />
        </section>
        <section className="container section" aria-label="Follow along">
          <div className="section-head is-stacked">
            <h2>Follow along</h2>
          </div>
          <FollowRow />
        </section>
      </main>
      <Colophon />
    </>
  );
}
