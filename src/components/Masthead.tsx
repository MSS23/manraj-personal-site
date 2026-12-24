"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CommandPalette } from "@/components/CommandPalette";

const navItems = [
  { id: "about", href: "/#about", label: "About" },
  { id: "portfolio", href: "/portfolio", label: "Projects" },
  { id: "notes", href: "/notes", label: "Notes" },
  { id: "guides", href: "/guides", label: "Guides" },
];

export function Masthead() {
  const pathname = usePathname();
  const page = pathname.startsWith("/notes") ? "notes" : pathname.startsWith("/portfolio") ? "portfolio" : pathname.startsWith("/guides") ? "guides" : null;

  const [scrolled, setScrolled] = useState(false);
  const [spied, setActive] = useState<string | null>(null);
  const active = page ?? spied;
  const navRef = useRef<HTMLElement | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track just the home sections represented in the main navigation.
  useEffect(() => {
    if (pathname !== "/" || !("IntersectionObserver" in window)) return;
    const sections = new Map([
      ["#about", "about"],
      ["#work", "portfolio"],
      [".featured-guides", "guides"],
      ["#elsewhere", "notes"],
    ]);
    const targets = Array.from(sections, ([selector, id]) => ({
      element: document.querySelector(selector), id,
    }));
    const visible = new Set<Element>();
    const spy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setActive(targets.find(({ element }) => element && visible.has(element))?.id ?? null);
    }, { rootMargin: "-35% 0px -55% 0px" });
    targets.forEach(({ element }) => { if (element) spy.observe(element); });
    return () => spy.disconnect();
  }, [pathname]);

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
        <Link href="/#top" className="mark" aria-label="Manraj Sidhu home">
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
              aria-current={active === item.id ? (item.href === pathname ? "page" : "location") : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <CommandPalette />
        <Link href="/#contact" className="btn btn-quiet nav-cta">
          Contact
        </Link>
        </div>
      </div>
      <span className="masthead-progress" aria-hidden="true" />
    </header>
  );
}
