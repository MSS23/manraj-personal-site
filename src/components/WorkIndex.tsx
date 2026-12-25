"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { BucketId } from "@/data/projects";

export type WorkRow = {
  id: string;
  folio: string;
  title: string;
  shelf: BucketId;
  shelfTitle: string;
  tag: string;
  result: string;
  img?: { src: string; alt: string };
};

/** The home-page index: shelf filters, and on a mouse a preview (screenshot and result line) that follows the pointer. */
export function WorkIndex({ rows, shelves }: { rows: WorkRow[]; shelves: { id: BucketId; title: string; count: number }[] }) {
  const [shelf, setShelf] = useState<BucketId | "all">("all");
  const [hover, setHover] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const shown = shelf === "all" ? rows : rows.filter((r) => r.shelf === shelf);
  const active = rows.find((r) => r.id === hover);

  const onMove = (e: React.PointerEvent) => {
    const el = wrap.current;
    if (!el || e.pointerType !== "mouse") return;
    const box = el.getBoundingClientRect();
    el.style.setProperty("--px", `${e.clientX - box.left}px`);
    el.style.setProperty("--py", `${e.clientY - box.top}px`);
    el.toggleAttribute("data-flip", e.clientX - box.left > box.width - 380); // no room on the right: show it left of the pointer
  };

  const chip = (id: BucketId | "all", title: string, count: number) => (
    <button key={id} type="button" className={`notes-chip ${shelf === id ? "is-on" : ""}`} aria-pressed={shelf === id} onClick={() => setShelf(id)}>
      {title}
      <span className="notes-chip-count">{count}</span>
    </button>
  );

  return (
    <>
      <div className="index-filter" role="group" aria-label="Filter projects by shelf">
        {chip("all", "All", rows.length)}
        {shelves.map((s) => chip(s.id, s.title, s.count))}
      </div>
      <p className="visually-hidden" aria-live="polite">
        Showing {shown.length} of {rows.length} projects
      </p>
      <div className="index-wrap" ref={wrap} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        {/* keyed by the shelf so the rows replay their entrance when the filter changes */}
        <ol className="index" key={shelf}>
          {shown.map((p, i) => (
            <li key={p.id} style={{ "--i": i } as React.CSSProperties}>
              <Link href={`/portfolio#${p.id}`} className="index-row" onPointerEnter={(e) => e.pointerType === "mouse" && setHover(p.id)}>
                <span className="index-num" aria-hidden="true">{p.folio}</span>
                <h3>{p.title}</h3>
                <span className="index-result">{p.result}</span>
                <span className="index-shelf">{p.shelfTitle}</span>
                <span className="index-tag">
                  {p.tag.split(" · ").filter((part) => part !== "Live").map((part) => (
                    <span key={part}>{part}</span>
                  ))}
                </span>
                <span className="index-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
        {/* the row itself carries the result line for touch and screen readers */}
        <div className={`index-preview ${active ? "is-on" : ""}`} aria-hidden="true">
          <div className={`index-preview-shots ${active?.img ? "" : "is-empty"}`}>
            {active?.img && <Image key={active.id} src={active.img.src} alt="" width={640} height={400} sizes="320px" />}
          </div>
          {active && (
            <p className="index-preview-text">
              <span>{active.shelfTitle}</span>
              {active.result}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
