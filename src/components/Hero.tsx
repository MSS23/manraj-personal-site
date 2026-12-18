import Link from "next/link";
import { CountUp } from "@/components/CountUp";
import { projects } from "@/data/projects";
import { getNotes, isVideo } from "@/lib/notes";
import { fmt, type Live } from "@/lib/live";
import { HermesDemo } from "@/stageshow/hermes/HermesDemo";

/** Stage hero: the head on seven columns, the Hermes demo on five. */
export function Hero() {
  return (
    <section className="hero proof" id="top">
      <div className="container hero-inner">
        <div className="stage-copy">
          <h1>
            <span className="line">Manraj</span>{" "}
            <span className="line"><em>Sidhu.</em></span>
          </h1>
          <p className="lead">I’m an AI engineer, entrepreneur and founder of Atlaria. I build tools that edit my videos, find padel courts and help me prepare for Pokémon tournaments.</p>
          <div className="hero-actions">
            <a href="/portfolio" className="btn">
              Explore projects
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
              How Hermes edits my videos <span aria-hidden="true">→</span>
            </Link>
          </figcaption>
        </figure>
      </div>
    </section>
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
