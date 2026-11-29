import Link from "next/link";
import { bucketOrder, buckets, countWord, projects, type BucketId } from "@/data/projects";

/** Areas of practice, one per portfolio shelf (bucket) in shelf order so the two never drift, each tied to the project that shows it. */
const AREA: Record<BucketId, { text: string; proof: string[] }> = {
  agents: {
    text: "Tools that extend Claude into a domain: 200+ MCP tools for competitive Pokémon, tested bit-for-bit against Pokémon Showdown's damage engine (1,199 tests), a court-availability server for AI assistants, scheduled agents that run daily.",
    proof: ["entry-mcp", "entry-padel-mcp", "entry-claude"],
  },
  pipelines: {
    text: "Workflows that take a job end to end: a raw clip in a Drive folder becomes an edited, captioned, scheduled reel; a Google review becomes a drafted reply to approve.",
    proof: ["entry-hermes", "entry-review-responder"],
  },
  products: {
    text: "Web and mobile apps with real users, support inboxes and compliance paperwork, run under Sidhu Studios Ltd.",
    proof: ["entry-vgc", "entry-atlaria", "entry-draft-league"],
  },
  brand: {
    text: "Static-site work for places I love, built without a framework so it stays light and loads fast.",
    proof: ["entry-oddonos"],
  },
};
const AREAS = bucketOrder.map((id) => ({ title: buckets[id].title, ...AREA[id] }));

const byId = (id: string) => projects.find((p) => p.id === id);

export function Expertise() {
  return (
    <section id="expertise" className="section">
      <div className="container">
        <div className="section-head">
          <h2>What I work on.</h2>
          <p className="lead">{countWord(AREAS.length)} areas, each shown by a project on this site rather than described.</p>
        </div>
        <ol className="offers">
          {AREAS.map((a) => (
            <li key={a.title} className="offer">
              <h3>{a.title}</h3>
              <p>{a.text}</p>
              <p className="offer-proof">
                <span>Shown in</span>
                {a.proof.map((id) => {
                  const p = byId(id);
                  if (!p) return null;
                  return (
                    <Link key={id} href={`/portfolio#${id}`}>
                      {p.title.split(" · ")[0]}
                    </Link>
                  );
                })}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
