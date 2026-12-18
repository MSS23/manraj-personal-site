"use client";

import { useEffect, useRef, useState } from "react";

/** Portfolio shelf links that stick under the masthead while the projects scroll, with the shelf in view lit. */
export function ShelfNav({ shelves }: { shelves: { id: string; title: string; count: number }[] }) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);

  // the masthead is taller on phones (two rows), so the offset is measured, not a token
  useEffect(() => {
    const mast = document.querySelector<HTMLElement>(".masthead");
    const nav = ref.current;
    if (!mast || !nav || !("ResizeObserver" in window)) return;
    // on <html> too: its scroll-padding has to clear both sticky bars, or focus and anchor jumps land under them
    const root = document.documentElement;
    const ro = new ResizeObserver(() => {
      nav.style.setProperty("--shelf-top", `${mast.offsetHeight}px`);
      root.style.setProperty("--shelf-top", `${mast.offsetHeight}px`);
    });
    ro.observe(mast);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--shelf-top");
    };
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const els = shelves.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => Boolean(el));
    // a shelf is "in view" while it crosses a band just under the sticky bars
    const inView = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inView.add(e.target.id);
          else inView.delete(e.target.id);
        }
        // none in the band (above the first shelf, past the last): no chip stays lit
        setActive(shelves.findLast((s) => inView.has(s.id))?.id ?? null);
      },
      { rootMargin: "-25% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [shelves]);

  // keep the lit link visible when the row scrolls sideways on phones
  useEffect(() => {
    const link = ref.current?.querySelector<HTMLElement>('[aria-current="location"]');
    const row = ref.current;
    if (link && row) row.scrollTo({ left: link.offsetLeft - row.clientWidth / 2 + link.offsetWidth / 2, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [active]);

  return (
    <nav className="shelf-nav" aria-label="Portfolio shelves" ref={ref}>
      {shelves.map((s) => (
        <a key={s.id} href={`#${s.id}`} className={`notes-chip ${active === s.id ? "is-on" : ""}`} aria-current={active === s.id ? "location" : undefined}>
          {s.title}
          <span className="notes-chip-count">{s.count}</span>
        </a>
      ))}
    </nav>
  );
}
