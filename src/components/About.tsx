"use client";

import Link from "next/link";

import Image from "next/image";
import { useState } from "react";

export function About() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section id="about" className="section">
      <div className="container about-grid">

        <div className="about-body">
          <h2>A little about me</h2>

          <ol className="about-numbered">
            <li>
              <p className="lead">
                I started <a href="https://atlaria.app">Atlaria</a> through Sidhu Studios Ltd. It’s a travel journal where you can pin photo albums to a globe and follow your friends’ trips.</p>
            </li>
            <li>
              <p>
                I’m experimenting with how much video editing I can do from my phone. I send a clip to Hermes, review the subtitles and approve the post in Telegram.</p>
            </li>
            <li>
              <p>
                I compete in Pokémon doubles tournaments. After rebuilding the same spreadsheet for each event,
                I made <a href="/portfolio#entry-vgc">VGC Team Report</a> to spot difficult matchups before I play.
              </p>
            </li>
          </ol>

          <div className={`about-rest ${expanded ? "is-open" : ""}`} id="about-rest" inert={!expanded}>
            <div className="about-rest-grid">
              <ol className="about-numbered about-numbered-rest" start={4} style={{ counterReset: "about 3" }}>
                <li>
                  <p>
                    Off the keyboard, I&apos;m a padel addict. If I&apos;m not at a court I&apos;m probably trying
                    to book one. Before that I co-hosted and edited <em>The DMC Podcast</em> with my mate Joseph for
                    three seasons. 127 episodes on personal development, mental health, and trying to be better.
                  </p>
                </li>
                <li>
                  <p>
                    I post what I&apos;m building on{" "}
                    <a href="https://www.instagram.com/manrajtalks/" target="_blank" rel="noopener noreferrer">
                      Instagram
                    </a>{" "}
                    and{" "}
                    <a href="https://www.tiktok.com/@manrajtalks" target="_blank" rel="noopener noreferrer">
                      TikTok as @manrajtalks
                    </a>
                    .
                  </p>
                </li>
              </ol>
            </div>
          </div>

          <button
            type="button"
            className="about-toggle"
            aria-expanded={expanded}
            aria-controls="about-rest"
            onClick={() => setExpanded((v) => !v)}
            suppressHydrationWarning
          >
            <span className="about-toggle-label">{expanded ? "Show less" : "More about me"}</span>
            <span className="about-toggle-chevron" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        </div>

        <figure className="portrait about-portrait">
          <Image src="/assets/portrait-hero.webp" alt="Portrait of Manraj Sidhu." width={800} height={800} sizes="(max-width: 60rem) 90vw, 30vw" />
        </figure>

        <dl className="facts">
          <div>
            <dt>Building</dt>
            <dd><a href="/portfolio#entry-atlaria">Atlaria</a> and <a href="/portfolio#entry-hermes">Hermes</a></dd>
          </div>
          <div>
            <dt>Tools</dt>
            <dd>TypeScript, Python, Postgres, n8n</dd>
          </div>
          <div>
            <dt>Writing</dt>
            <dd><Link href="/notes">Notes on building with AI</Link></dd>
          </div>
          <div>
            <dt>Social</dt>
            <dd><a href="https://x.com/manrajtalks">@manrajtalks on X</a></dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
