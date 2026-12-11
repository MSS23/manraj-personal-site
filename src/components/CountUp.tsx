"use client";

import { useEffect, useRef } from "react";

/** Counts a figure up from zero the first time it scrolls into view. The server renders the final value, so no-JS and reduced motion read it as is. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^([\d,]+)()$/); // whole numbers only: "18th" stays as written
    if (!el || !m || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = Number(m[1].replace(/,/g, ""));
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / 1200, 1);
          el.textContent = Math.round(target * (1 - (1 - p) ** 3)).toLocaleString("en-GB") + m[2];
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}
