import Link from "next/link";
import { CountUp } from "@/components/CountUp";
import { STACK } from "@/components/Marquee";
import { projects } from "@/data/projects";
import { getNotes, isVideo } from "@/lib/notes";
import { fmt, type Live } from "@/lib/live";
import { HermesDemo } from "@/stageshow/hermes/HermesDemo";

/** Stage hero: the head on seven columns, the Hermes demo on five; the stack ticker closes the stage. */
export function Hero() {
  const latest = getNotes()[0];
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

        <figure className="hero-side hero-demo" aria-label="Demo of Hermes, a Telegram bot: a raw clip lands in Drive, the bot cuts, subtitles and captions it, and one tap on Approve gives the reel a posting slot.">
          {/* the figure label describes it; the chat inside is not read out a second time */}
          <div aria-hidden="true">
            <HermesDemo />
          </div>
          <figcaption>
            <Link href="/portfolio#entry-hermes">
              How Hermes works <span aria-hidden="true">→</span>
            </Link>
          </figcaption>
        </figure>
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
