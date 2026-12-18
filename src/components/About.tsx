"use client";

import Image from "next/image";
import { useState } from "react";
import { Marquee } from "@/components/Marquee";

export function About() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section id="about" className="section">
      <div className="container about-grid">

        <div className="about-body">
          <h2>What I’m working on.</h2>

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
                I compete in Pokémon VGC, the official doubles format, and travel to regional tournaments when I
                can. The format is full of repetitive analysis: damage maths, speed tiers, threat coverage. So I
                built the tools I wished existed, for myself first and the community second.
              </p>
            </li>
          </ol>

          <div className={`about-rest ${expanded ? "is-open" : ""}`} id="about-rest" aria-hidden={!expanded}>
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
                    . The thread through all of it is the same: AI inside a workflow, taking the parts of the job I
                    never want to do again.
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
            <span className="about-toggle-label">{expanded ? "Show less" : "More about Manraj"}</span>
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
              <dt>Working on</dt>
              <dd>AI agents, video editing and Atlaria</dd>
            </div>
            <div>
              <dt>Tools</dt>
              <dd>TypeScript, Python, Postgres, n8n</dd>
            </div>
            <Marquee />
            <div>
              <dt>Competing</dt>
              <dd>Pokémon VGC regionals</dd>
            </div>
            <div>
              <dt>Off-screen</dt>
              <dd>Padel, badly and often</dd>
            </div>
            <div>
              <dt>Writing</dt>
              <dd>Build notes on this site, from the reels</dd>
            </div>
            <div>
              <dt>Short-form</dt>
              <dd><a href="https://x.com/manrajtalks">@manrajtalks on X</a>, Instagram and TikTok</dd>
            </div>
            <div>
              <dt>Podcast</dt>
              <dd>The DMC Podcast, 3 seasons on Spotify</dd>
            </div>
        </dl>
      </div>
    </section>
  );
}
