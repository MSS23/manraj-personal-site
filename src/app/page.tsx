import { About } from "@/components/About";
import { Colophon } from "@/components/Colophon";
import { Contact } from "@/components/Contact";
import { FeaturedGuides } from "@/components/FeaturedGuides";
import { Figures, Hero } from "@/components/Hero";
import { Masthead } from "@/components/Masthead";
import { Reveal } from "@/components/Reveal";
import { Work } from "@/components/Work";
import { Writing } from "@/components/Writing";
import { liveStats } from "@/lib/live";

export default async function HomePage() {
  const live = await liveStats();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Masthead />
      <main id="main">
        <Hero />
        <Reveal><About /></Reveal>
        <Reveal><Work live={live} /></Reveal>
        <Reveal><Figures live={live} /></Reveal>
        <Reveal><FeaturedGuides /></Reveal>
        <Reveal><Writing /></Reveal>
        <Reveal><Contact /></Reveal>
      </main>
      <Colophon />
    </>
  );
}
