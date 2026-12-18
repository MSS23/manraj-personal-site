import { ArrowUpRight } from "lucide-react";

const selections = [
  { id: "entry-atlaria", title: "Atlaria", summary: "Pin your travel photos to a globe and follow your friends’ trips." },
  { id: "entry-vgc", title: "VGC Team Report", summary: "Check a Pokémon team’s matchups before taking it to a tournament." },
  { id: "entry-hermes", title: "Hermes", summary: "Turn a raw clip into a subtitled video and approve it in Telegram." },
];

function Sketch({ id }: { id: string }) {
  return (
    <svg className="project-sketch" viewBox="0 0 320 156" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {id === "entry-atlaria" ? (
        <g transform="rotate(-18 160 78)">
          <circle cx="160" cy="78" r="58" fill="var(--color-paper-hi)" />
          <ellipse cx="160" cy="78" rx="31" ry="58" />
          <path d="M102 78h116M160 20v116M111 47q49 21 98 0M111 109q49-21 98 0" />
          <ellipse cx="160" cy="78" rx="104" ry="19" strokeDasharray="3 5" stroke="var(--color-accent-fill)" />
          <g transform="rotate(18 194 64)">
            <path d="M194 64Q176 44 176 35a18 18 0 1 1 36 0Q212 44 194 64Z" fill="var(--color-accent-fill)" stroke="var(--color-accent-fill)" />
            <circle cx="194" cy="35" r="6" fill="var(--color-paper-hi)" stroke="none" />
          </g>
        </g>
      ) : id === "entry-vgc" ? (
        <g transform="translate(160 78)">
          {[1, .66, .33].map(scale => <path key={scale} transform={`scale(${scale})`} d="M0-63 55-32 55 32 0 63-55 32-55-32Z" fill="var(--color-paper-hi)" />)}
          <path d="M0-63V63M-55-32 55 32M-55 32 55-32" strokeDasharray="2 4" />
          <path d="M0-55 28-16 48 28 0 32-51 30-20-12Z" stroke="var(--color-accent-fill)" strokeWidth="2" fill="var(--color-accent)" fillOpacity=".2" />
          {[[0,-55],[28,-16],[48,28],[0,32],[-51,30],[-20,-12]].map(([x,y]) => <circle key={y} cx={x} cy={y} r="4" stroke="var(--color-accent-fill)" fill="var(--color-paper-hi)" />)}
        </g>
      ) : (
        <g>
          <rect x="79" y="24" width="162" height="108" rx="8" fill="var(--color-paper-hi)" />
          <path d="M80 96H240M150 43v34l28-17Z" fill="var(--color-accent-fill)" />
          {Array.from({length: 35}, (_, i) => {
            const h = 3 + Math.round(Math.abs(Math.sin(i * 2) * Math.cos(i / 4)) * 9);
            return <path key={i} d={`M${92+i*4} ${114-h}v${2*h}`} />;
          })}
          <path d="M195 87v54m-5-54h10l-5 7Z" stroke="var(--color-accent-fill)" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}

export function SelectedProjects() {
  return (
    <section id="selected" className="container" aria-label="Selected projects">
      <ul className="project-picks">
        {selections.map(({ id, title, summary }) => (
          <li key={id}>
            <a href={`#${id}`}>
              <Sketch id={id} />
              <h2>{title}<ArrowUpRight aria-hidden="true" size={20} /></h2>
              <p>{summary}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
