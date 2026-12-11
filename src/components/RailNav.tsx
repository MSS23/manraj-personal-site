"use client";

/** Previous / next buttons for a horizontal rail, for readers without a trackpad. */
export function RailNav({ target }: { target: string }) {
  const move = (dir: 1 | -1) => {
    const rail = document.getElementById(target);
    rail?.scrollBy({ left: dir * rail.clientWidth * 0.8, behavior: "smooth" });
  };
  const arrow = (dir: 1 | -1, label: string) => (
    <button type="button" className="rail-arrow" aria-label={label} onClick={() => move(dir)}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d={dir === 1 ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
  return (
    <span className="rail-nav">
      {arrow(-1, "Scroll notes back")}
      {arrow(1, "Scroll notes forward")}
    </span>
  );
}
