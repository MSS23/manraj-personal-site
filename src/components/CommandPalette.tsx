"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { matchItems, PAGES, type SearchItem } from "@/lib/search";

/** Site search: a button in the masthead and a dialog that opens on "/" or Ctrl/Cmd+K. The index loads from /search.json on first open. */
export function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState(0);
  const results = useMemo(() => matchItems(items ?? PAGES, query), [items, query]);

  const open = useCallback(() => {
    const d = dialog.current;
    if (!d || d.open) return;
    setQuery("");
    setSel(0);
    d.showModal();
    if (!items)
      fetch("/search.json")
        .then((r) => (r.ok ? r.json() : PAGES))
        .then((loaded: SearchItem[]) => {
          setItems(loaded);
          setSel(0);
        })
        .catch(() => setItems(PAGES));
  }, [items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
      if (e.key?.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      } else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => dialog.current?.close();

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = results.length ? (sel + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length : 0;
      setSel(next);
      list.current?.children[next]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      list.current?.querySelector<HTMLAnchorElement>('[aria-selected="true"] a')?.click();
    }
  };

  return (
    <>
      <button type="button" className="search-btn" onClick={open} aria-label="Search the site" aria-keyshortcuts="/ Control+K Meta+K">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="search-btn-text">Search</span>
        <kbd aria-hidden="true">/</kbd>
      </button>

      {/* a click on the backdrop lands on the dialog itself */}
      <dialog ref={dialog} className="palette" aria-label="Search the site" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="palette-box">
          <input
            className="palette-input"
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-autocomplete="list"
            aria-controls="palette-list"
            aria-activedescendant={results[sel] ? `palette-opt-${sel}` : undefined}
            aria-label="Search projects, notes and guides"
            placeholder="Search projects, notes and guides"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSel(0);
            }}
            onKeyDown={onInputKey}
          />
          <ul className="palette-list" id="palette-list" role="listbox" aria-label="Results" ref={list}>
            {results.map((r, i) => {
              const external = r.h.startsWith("http");
              const body = (
                <>
                  <span className="palette-title">{r.t}</span>
                  <span className="palette-group">{r.g}{external ? " ↗" : ""}</span>
                </>
              );
              return (
                <li key={r.h + r.t} id={`palette-opt-${i}`} role="option" aria-selected={i === sel} onPointerMove={() => i !== sel && setSel(i)}>
                  {external ? (
                    <a href={r.h} target="_blank" rel="noopener noreferrer" tabIndex={-1} onClick={close}>
                      {body}
                    </a>
                  ) : (
                    <Link href={r.h} tabIndex={-1} onClick={close}>
                      {body}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          {results.length === 0 && <p className="palette-empty">Nothing matches &ldquo;{query}&rdquo;. Try a tool, a project or a topic.</p>}
          <p className="palette-foot" aria-hidden="true">
            <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
            <span><kbd>Enter</kbd> open</span>
            <span><kbd>Esc</kbd> close</span>
          </p>
        </div>
      </dialog>
    </>
  );
}
