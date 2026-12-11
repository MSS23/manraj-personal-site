"use client";

import { useMemo, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { GuideCard } from "@/components/GuideCard";
import { searchGuides, type Guide } from "@/lib/guides";

const PLACEHOLDER = "Search a keyword, e.g. PLUGIN";

function GuidesContent({ guides }: { guides: Guide[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const query = searchParams.get("k") ?? "";

  function setQuery(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (next) params.set("k", next);
    else params.delete("k");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const filtered = useMemo(() => {
    return query.trim() ? searchGuides(guides, query) : guides;
  }, [guides, query]);

  return (
    <>
      <div className="guides-toolbar">
        <label htmlFor="keyword-search" className="visually-hidden">
          Search by keyword
        </label>
        <input
          id="keyword-search"
          type="search"
          placeholder={PLACEHOLDER}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="guides-search-input"
        />
        <p className="guides-count" aria-live="polite" aria-atomic="true">
          {filtered.length === guides.length
            ? `${guides.length} ${guides.length === 1 ? "guide" : "guides"}`
            : `${filtered.length} of ${guides.length} ${guides.length === 1 ? "guide" : "guides"}`}
        </p>
      </div>
      {filtered.length === 0 ? (
        <div className="guides-empty">
          <p>
            No guides match &ldquo;{query}&rdquo;. Try a different keyword or{" "}
            <button type="button" onClick={() => setQuery("")} className="guides-clear-link">
              see all guides
            </button>
            .
          </p>
        </div>
      ) : (
        <div className="guides-grid">
          {filtered.map((guide) => (
            <GuideCard key={guide.guideUrl} guide={guide} />
          ))}
        </div>
      )}
    </>
  );
}

export function GuidesList({ guides }: { guides: Guide[] }) {
  return (
    <section className="container notes-body">
      <Suspense
        fallback={
          <>
            <div className="guides-toolbar">
              <label htmlFor="keyword-search" className="visually-hidden">
                Search by keyword
              </label>
              <input id="keyword-search" type="search" placeholder={PLACEHOLDER} className="guides-search-input" defaultValue="" disabled />
              <p className="guides-count">
                {guides.length} {guides.length === 1 ? "guide" : "guides"}
              </p>
            </div>
            <div className="guides-grid">
              {guides.map((guide) => (
                <GuideCard key={guide.guideUrl} guide={guide} />
              ))}
            </div>
          </>
        }
      >
        <GuidesContent guides={guides} />
      </Suspense>
    </section>
  );
}
