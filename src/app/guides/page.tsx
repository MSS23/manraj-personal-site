import type { Metadata } from "next";
import { GuidesList } from "@/components/GuidesList";
import { Newsletter } from "@/components/Newsletter";
import { Colophon } from "@/components/Colophon";
import { Masthead } from "@/components/Masthead";
import { getNotes } from "@/lib/notes";
import { getGuides } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Guides · Manraj Sidhu",
  description: "Free guides from comment keywords: prompts, blueprints, and step-by-step setups for building with AI.",
  alternates: { canonical: "https://www.manrajssidhu.com/guides" },
  openGraph: {
    title: "Guides · Manraj Sidhu",
    description: "Free guides from comment keywords: prompts, blueprints, and step-by-step setups for building with AI.",
    url: "https://www.manrajssidhu.com/guides",
    type: "website",
  },
};

export default function GuidesPage() {
  const notes = getNotes();
  const guides = getGuides(notes);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Guides",
    description: "Free guides from comment keywords: prompts, blueprints, and step-by-step setups for building with AI.",
    url: "https://www.manrajssidhu.com/guides",
    author: {
      "@type": "Person",
      name: "Manraj Sidhu",
      url: "https://www.manrajssidhu.com",
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: guides.length,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Masthead />
      <main id="main" className="notes-page">
        <section className="container notes-head">
          <h1>Guides</h1>
          <p className="lead">
            Came from a video? Comment the keyword or search below.
            Each guide includes the setup, tools, and a prompt to build your own.
          </p>
        </section>
        <GuidesList guides={guides} />
        <section className="container" style={{ marginTop: "4rem" }}>
          <Newsletter />
        </section>
      </main>
      <Colophon />
    </>
  );
}
