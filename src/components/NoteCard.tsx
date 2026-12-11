import Image from "next/image";
import Link from "next/link";
import { TikTokEmbed } from "@/components/TikTokEmbed";
import { formatDate, isVideo, KIND_LABEL, reelEmbed, type Note } from "@/lib/note-types";

/** The first sentence or so of the summary; the whole text is on the note page. */
function blurb(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= 150) return flat;
  const cut = flat.slice(0, 150);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 100)) + "…";
}

function Body({ note }: { note: Note }) {
  return (
    <>
      <h3 className="note-card-title">{note.title}</h3>
      <p className="note-card-meta">
        {note.series ? (
          <span className="note-card-series">
            {note.series}
            {note.episode ? ` ${note.episode}` : ""}
          </span>
        ) : (
          <span className="note-card-series">{note.pillar ?? "Note"}</span>
        )}
        <time dateTime={note.date}>{formatDate(note.date)}</time>
      </p>
      {note.summary && <p className="note-card-summary">{blurb(note.summary)}</p>}
    </>
  );
}

export function NoteCard({ note }: { note: Note }) {
  const video = isVideo(note.kind);
  const em = video ? reelEmbed(note.links) : undefined;
  if (em) {
    // Reels play in place: a button can't live inside a link, so only the text links to the note.
    return (
      <article className={`note-card note-card-reel note-card-${note.kind}`}>
        <div className="note-card-media">
          <TikTokEmbed {...em} cover={note.cover ?? undefined} title={note.title} />
        </div>
        <div className="note-card-body-wrap">
          <Link href={`/notes/${note.slug}`} className="note-card-body">
            <Body note={note} />
          </Link>
          {note.keyword && note.guideUrl && (
            <div className="note-card-guide-link">
              <span className="guide-card-keyword">{note.keyword}</span>
              <a href={note.guideUrl} target="_blank" rel="noopener noreferrer" className="btn btn-quiet btn-small" aria-label={`Open guide: ${note.keyword}`}>
                Open guide
              </a>
            </div>
          )}
        </div>
      </article>
    );
  }
  const label = note.kind === "carousel" ? note.slides.length > 1 ? `${note.slides.length} slides` : KIND_LABEL.carousel : KIND_LABEL[note.kind];
  
  // For non-reel cards, we need to avoid nested links if there's a guide
  if (note.keyword && note.guideUrl) {
    return (
      <article className={`note-card ${video ? "note-card-reel " : ""}note-card-${note.kind}`}>
        <Link href={`/notes/${note.slug}`} className="note-card-media" tabIndex={-1} aria-hidden="true">
          {note.cover ? (
            <Image src={note.cover} alt="" fill sizes="(max-width: 40rem) 80vw, 20rem" />
          ) : (
            <div className="note-card-blank" aria-hidden="true">
              <span>M</span>
            </div>
          )}
          <span className="note-card-badge">
            {video && (
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                <path d="M2 1.5v7l6-3.5z" fill="currentColor" />
              </svg>
            )}
            {label}
          </span>
        </Link>
        <div className="note-card-body-wrap">
          <Link href={`/notes/${note.slug}`} className="note-card-body">
            <Body note={note} />
          </Link>
          <div className="note-card-guide-link">
            <span className="guide-card-keyword">{note.keyword}</span>
            <a href={note.guideUrl} target="_blank" rel="noopener noreferrer" className="btn btn-quiet btn-small" aria-label={`Open guide: ${note.keyword}`}>
              Open guide
            </a>
          </div>
        </div>
      </article>
    );
  }
  
  return (
    <Link href={`/notes/${note.slug}`} className={`note-card ${video ? "note-card-reel " : ""}note-card-${note.kind}`}>
      <div className="note-card-media">
        {note.cover ? (
          <Image src={note.cover} alt="" fill sizes="(max-width: 40rem) 80vw, 20rem" />
        ) : (
          <div className="note-card-blank" aria-hidden="true">
            <span>M</span>
          </div>
        )}
        <span className="note-card-badge">
          {video && (
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M2 1.5v7l6-3.5z" fill="currentColor" />
            </svg>
          )}
          {label}
        </span>
      </div>
      <div className="note-card-body">
        <Body note={note} />
      </div>
    </Link>
  );
}
