"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CommandPalette } from "@/components/CommandPalette";

const navItems = [
  { id: "about", href: "/#about", label: "About" },
  { id: "work", href: "/#work", label: "Work" },
  { id: "notes", href: "/notes", label: "Notes" },
  { id: "guides", href: "/guides", label: "Guides" },
  { id: "newsletter", href: "/#newsletter", label: "Newsletter" },
  { id: "portfolio", href: "/portfolio", label: "Portfolio" },
];

export function Masthead() {
  const pathname = usePathname();
  const page = pathname.startsWith("/notes") ? "notes" : pathname.startsWith("/portfolio") ? "portfolio" : pathname.startsWith("/guides") ? "guides" : null;
  const onNotes = page !== null;
  const [scrolled, setScrolled] = useState(false);
  const [spied, setActive] = useState<string | null>(null);
  const active = onNotes ? page : spied; // on /notes and /portfolio that link stays lit
  const navRef = useRef<HTMLElement | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scrollspy on the home page only; on /notes the Notes link stays lit.
  useEffect(() => {
    if (onNotes) return;
    if (!("IntersectionObserver" in window)) return;
    const sections = navItems
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    const spy = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    sections.forEach((s) => spy.observe(s));
    return () => spy.disconnect();
  }, [onNotes]);

  // Measure the active link and slide the pill underneath it.
  useEffect(() => {
    const measure = () => {
      const nav = navRef.current;
      if (!nav || !active) {
        setPill(null);
        return;
      }
      const link = nav.querySelector<HTMLAnchorElement>(`a[data-id="${active}"]`);
      if (!link) {
        setPill(null);
        return;
      }
      const navRect = nav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      setPill({ left: linkRect.left - navRect.left, width: linkRect.width });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  return (
    <header className={`masthead ${scrolled ? "is-scrolled" : ""}`}>
      <div className="container masthead-inner">
        <Link href="/#top" className="mark" aria-label="Home">
          <span className="mark-glyph">Manraj Sidhu</span>
        </Link>
        <div className="masthead-right">
        <nav className="nav" aria-label="Primary" ref={navRef}>
          {pill && (
            <span
              className="nav-pill"
              aria-hidden="true"
              style={{ transform: `translateX(${pill.left}px)`, width: `${pill.width}px` }}
            />
          )}
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              data-id={item.id}
              className={active === item.id ? "is-active" : ""}
              aria-current={active === item.id ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <CommandPalette />
        <Link href="/#contact" className="btn nav-cta">
          Get in touch
        </Link>
        </div>
      </div>
      <span className="masthead-progress" aria-hidden="true" />
    </header>
  );
}
