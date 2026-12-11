import Image from "next/image";
import Link from "next/link";
import { CountUp } from "@/components/CountUp";
import { STACK } from "@/components/Marquee";
import { projects } from "@/data/projects";
import { getNotes, isVideo } from "@/lib/notes";
import { fmt, type Live } from "@/lib/live";

const Tick = () => (
  <svg className="runlog-tick" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Stage hero: the head on seven columns, the portrait on five with the run log pinned to it; the stack ticker closes the stage. */
export function Hero({ live }: { live: Live }) {
  const latest = getNotes()[0];
  // each line is a claim a case study backs; the link goes to that case study
  const log = [
    { href: "/portfolio#entry-claude", text: "Day prepped by a scheduled agent" },
    { href: "/portfolio#entry-hermes", text: "Raw clip captioned and given a posting slot" },
    { href: "/portfolio#entry-mcp", text: "1,199 tests, bit-for-bit with Showdown" },
    { href: "/portfolio#entry-draft-league", text: `${fmt(live.draftUsers)} sign-ups on the draft simulator` },
  ];
  return (
    <>
    <section className="hero proof" id="top">
      <div className="container hero-inner">
        <div className="stage-copy">
          {latest && (
            <Link href={`/notes/${latest.slug}`} className="hero-pill">
              <span className="hero-pill-tag">New</span>
              <span className="hero-pill-title">{latest.title}</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}
          <h1>
            <span className="line">Manraj</span>
            <span className="line"><em>Sidhu.</em></span>
          </h1>
          <p className="lead">I build the boring half: AI agents, automations and products, tested on my own work first.</p>
          <div className="hero-actions">
            <a href="/portfolio" className="btn">
              See the portfolio
            </a>
            <a href="#contact" className="btn btn-quiet">
              Get in touch
            </a>
          </div>
        </div>

        <div className="hero-side">
        <figure className="hero-figure hero-portrait">
          <div className="sheet">
            <div className="shot">
              <Image src="/assets/portrait-hero.webp" alt="Portrait of Manraj Sidhu." width={800} height={800} sizes="(max-width: 60rem) 90vw, 40vw" preload />
            </div>
          </div>
        </figure>
          <aside className="runlog" aria-label="Shipped and running">
            <p className="runlog-head">
              <span className="pulse" aria-hidden="true" />
              Shipped and running
            </p>
            <ol>
              {log.map((l, i) => (
                <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                  <Link href={l.href}>
                    <Tick />
                    <span>{l.text}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </div>
    </section>

    {/* decorative: the same stack is a row of the About facts list */}
    <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1, 2].map((copy) => (
            <ul key={copy}>
              {STACK.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </>
  );
}

/** The four figures that used to sit under the hero head, as a strip of their own. */
export function Figures({ live }: { live: Live }) {
  const stats: { num: string; label: string; live?: boolean }[] = [
    { num: String(projects.length), label: "projects shipped" },
    { num: fmt(live.vgcUsers), label: "players on VGC Team Report", live: true },
    { num: String(getNotes().filter((n) => isVideo(n.kind)).length), label: "videos on building in public" },
    { num: "18th", label: "EUIC 2026, Pokémon VGC" },
  ];
  return (
    <section className="section-s" aria-label="At a glance">
      <div className="container">
      <ul className="figures">
        {stats.map((st) => (
          <li key={st.label}>
            <span className={st.live ? "figure-num is-live" : "figure-num"}>
              <CountUp key={st.num} value={st.num} />
              {st.live && <span className="pulse" aria-hidden="true" />}
            </span>
            <span className="figure-label">{st.label}</span>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
