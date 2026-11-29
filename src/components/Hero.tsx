import Image from "next/image";
import { projects } from "@/data/projects";
import { getNotes, isVideo } from "@/lib/notes";
import { fmt, type Live } from "@/lib/live";

/** Stage hero: the head on seven columns, the portrait on five, crop-marked on the proof sheet. */
export function Hero() {
  return (
    <section className="hero proof" id="top">
      <div className="container hero-inner">
        <div className="stage-copy">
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

        <figure className="hero-figure hero-portrait">
          <div className="sheet">
            <div className="shot">
              <Image src="/assets/portrait-hero.webp" alt="Portrait of Manraj Sidhu." width={800} height={800} sizes="(max-width: 60rem) 90vw, 40vw" preload />
            </div>
          </div>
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
            <span className={st.live ? "figure-num is-live" : "figure-num"}>{st.num}</span>
            <span className="figure-label">{st.label}</span>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
