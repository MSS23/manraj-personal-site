"use client";

import { useMemo, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { searchGuides, type Guide } from "@/lib/guides";

function GuideCard({ guide }: { guide: Guide }) {
  const keywordLabel = guide.keywords.length === 1
    ? guide.keywords[0]
    : `${guide.keywords[0]} and ${guide.keywords.length - 1} more`;
  
  return (
    <article className="guide-card">
      <div className="guide-card-body">
        <h2 className="guide-card-title">
          <a href={guide.guideUrl} target="_blank" rel="noopener noreferrer" aria-label={`${guide.title} guide on Notion`}>
            {guide.title}
          </a>
        </h2>
        {guide.keywords.length > 0 && (
          <div className="guide-card-keywords">
            {guide.keywords.map((kw) => (
              <span key={kw} className="guide-card-keyword">
                {kw}
              </span>
            ))}
          </div>
        )}
        <div className="guide-card-links">
          <a
            href={guide.guideUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="guide-card-link guide-card-link-primary"
            aria-label={`Open ${keywordLabel} guide on Notion`}
          >
            Open guide
          </a>
          {guide.links.tiktok && (
            <a
              href={guide.links.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="guide-card-link"
              aria-label={`Watch ${keywordLabel} video on TikTok`}
            >
              TikTok
            </a>
          )}
          {guide.links.instagram && (
            <a
              href={guide.links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="guide-card-link"
              aria-label={`Watch ${keywordLabel} video on Instagram`}
            >
              Instagram
            </a>
          )}
          <Link href={`/notes/${guide.primaryNote.slug}`} className="guide-card-link">
            Read note
          </Link>
        </div>
      </div>
    </article>
  );
}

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
      <div className="guides-search">
        <label htmlFor="keyword-search" className="visually-hidden">
          Search by keyword
        </label>
        <input
          id="keyword-search"
          type="search"
          placeholder="Search by keyword (e.g., PLUGIN, HERMES, CLAUDE)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="guides-search-input"
        />
      </div>
      <div className="guides-count" aria-live="polite" aria-atomic="true">
        {filtered.length === guides.length
          ? `${guides.length} ${guides.length === 1 ? "guide" : "guides"}`
          : `${filtered.length} of ${guides.length} ${filtered.length === 1 ? "guide" : "guides"}`}
      </div>
      {filtered.length === 0 ? (
        <div className="guides-empty">
          <p>
            No guides match &ldquo;{query}&rdquo;. Try a different keyword or{" "}
            <button
              type="button"
              onClick={() => setQuery("")}
              className="guides-clear-link"
            >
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
            <div className="guides-search">
              <label htmlFor="keyword-search" className="visually-hidden">
                Search by keyword
              </label>
              <input
                id="keyword-search"
                type="search"
                placeholder="Search by keyword (e.g., PLUGIN, HERMES, CLAUDE)"
                className="guides-search-input"
                defaultValue=""
                disabled
              />
            </div>
            <div className="guides-count">
              {guides.length} {guides.length === 1 ? "guide" : "guides"}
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
