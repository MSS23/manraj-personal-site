"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { NoteCard } from "@/components/NoteCard";
import Link from "next/link";
import { formatDate, KIND_LABEL, type Note, type NoteKind } from "@/lib/note-types";

type Filter = "all" | NoteKind;

export function NotesGrid({ notes, series }: { notes: Note[]; series: string[] }) {
  const [kind, setKind] = useState<Filter>("all");
  const [show, setShow] = useState<string>("");
  const [query, setQuery] = useState("");
  const [grid, setGrid] = useState(false);
  const filtered = Boolean(query || show || kind !== "all");
  function reset() {
    setKind("all");
    setShow("");
    setQuery("");
  }
  const q = useDeferredValue(query.trim().toLowerCase());

  const counts = useMemo(
    () => ({
      all: notes.length,
      carousel: notes.filter((n) => n.kind === "carousel").length,
      reel: notes.filter((n) => n.kind === "reel").length,
      motion: notes.filter((n) => n.kind === "motion").length,
      newsletter: notes.filter((n) => n.kind === "newsletter").length,
    }),
    [notes],
  );

  const shown = useMemo(
    () =>
      notes.filter((n) => {
        if (kind !== "all" && n.kind !== kind) return false;
        if (show && n.series !== show) return false;
        if (!q) return true;
        const hay = [n.title, n.hook, n.summary, n.series, n.pillar, n.keyword, ...n.tags, ...n.body]
          .join(" ")
          .toLowerCase();
        return q.split(/\s+/).every((w) => hay.includes(w));
      }),
    [notes, kind, show, q],
  );

  const chips: { id: Filter; label: string }[] = (
    [
      { id: "all", label: "All" },
      { id: "carousel", label: "Carousels" },
      { id: "reel", label: "Reels" },
      { id: "motion", label: "Motion reels" },
      { id: "newsletter", label: "Newsletters" },
    ] as const
  ).filter((c) => counts[c.id] > 0);
  const oneKind = chips.length <= 2; // "All" + one kind says nothing: hide the chips

  return (
    <>
      <div className="notes-toolbar" role="group" aria-label="Filter notes">
        <label className="notes-search">
          <span className="sr-only">Search notes</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            enterKeyHint="search"
            placeholder="Search notes…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {!oneKind && (
          <label className="notes-select notes-format">
            <span className="sr-only">Format</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as Filter)}>
              {chips.map(({ id, label }) => (
                <option key={id} value={id}>{id === "all" ? "All formats" : label}</option>
              ))}
            </select>
          </label>
        )}
        {!oneKind && (
          <div className="notes-chips">
            {chips.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`notes-chip ${kind === c.id ? "is-on" : ""}`}
                aria-pressed={kind === c.id}
                onClick={() => setKind(c.id)}
              >
                {c.label} <span className="notes-chip-count">{counts[c.id]}</span>
              </button>
            ))}
          </div>
        )}
        {series.length > 0 && (
          <label className="notes-select">
            <span className="sr-only">Series</span>
            <select value={show} onChange={(e) => setShow(e.target.value)}>
              <option value="">All series</option>
              {series.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="archive-controls">
        <span role="status">{shown.length} {shown.length === 1 ? "note" : "notes"}</span>
        {filtered && <button type="button" className="notes-reset" onClick={reset}>Clear filters</button>}
        <div className="notes-chips" role="group" aria-label="View notes as">
          {["List", "Grid"].map((label) => (
            <button key={label} type="button" aria-pressed={grid === (label === "Grid")}
              className={grid === (label === "Grid") ? "notes-chip is-on" : "notes-chip"}
              onClick={() => setGrid(label === "Grid")}>{label}</button>
          ))}
        </div>
      </div>

      {shown.length && !grid ? (
        <ul className="archive-list">
          {shown.map((n) => (
            <li key={n.slug}>
              <Link href={`/notes/${n.slug}`} prefetch={false}>
                <time dateTime={n.date}>{formatDate(n.date)}</time>
                <span>{n.title}</span>
                <small>{KIND_LABEL[n.kind]}</small>
              </Link>
              {n.guideUrl && <a href={n.guideUrl} aria-label={`Guide for ${n.title}`}>Guide ↗</a>}
            </li>
          ))}
        </ul>
      ) : shown.length ? (
        <div className="notes-grid">
          {shown.map((n) => (
            <NoteCard key={n.slug} note={n} />
          ))}
        </div>
      ) : (
        <p className="notes-empty">
          No matching notes. Try a different keyword or clear the filters above.
        </p>
      )}
    </>
  );
}
