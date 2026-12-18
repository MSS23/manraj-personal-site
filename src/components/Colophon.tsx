"use client";

import Link from "next/link";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

export function Colophon() {
  // null on the server (the page is static), this year once hydrated
  const year = useSyncExternalStore(noop, () => new Date().getFullYear(), () => null);

  return (
    <footer className="colophon proof">
      <div className="container colophon-inner">
        <div className="colophon-mast">
          <p className="colophon-name">Manraj Sidhu</p>
          <p className="colophon-role">AI engineer and founder of Atlaria.</p>
          <nav className="footer-nav" aria-label="Footer">
            <Link href="/portfolio">Projects</Link>
            <Link href="/notes">Notes</Link>
            <Link href="/guides">Guides</Link>
          </nav>
        </div>
        <ul className="colophon-links" aria-label="Elsewhere">
          <li><a href="https://x.com/manrajtalks">X @manrajtalks</a></li>
          <li>
            <a href="https://www.linkedin.com/in/manraj-sidhu/" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href="https://www.instagram.com/manrajtalks/" target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          </li>
          <li>
            <a href="https://github.com/MSS23" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
        </ul>
        <ul className="colophon-links" aria-label="Listen and write">
          <li>
            <a href="https://substack.com/@manrajtalks" target="_blank" rel="noopener noreferrer">
              Substack
            </a>
          </li>
          <li>
            <a href="https://open.spotify.com/show/5lS5DvT73hfAvxMPVfM91b" target="_blank" rel="noopener noreferrer">
              Podcast
            </a>
          </li>
          <li>
            <a href="https://www.tiktok.com/@manrajtalks" target="_blank" rel="noopener noreferrer">
              TikTok
            </a>
          </li>
          <li>
            <a href="mailto:contact@manrajssidhu.com">Email</a>
          </li>
        </ul>
        <div className="colophon-meta">
          <span>{year ? `© ${year} Manraj Sidhu.` : "© Manraj Sidhu."}</span>
          <a href="#main">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
