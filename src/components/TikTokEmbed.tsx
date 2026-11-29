"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";

/** Poster first, the TikTok or Instagram player only after a tap: keeps the page light and third-party-free until asked. */
export function TikTokEmbed({ src, name, cover, title, url }: { src: string; name: string; cover?: string; title: string; url: string }) {
  const [on, setOn] = useState(false);
  const id = useId();
  // One player at a time: starting a reel stops any other on the page.
  useEffect(() => {
    const stop = (e: Event) => (e as CustomEvent<string>).detail !== id && setOn(false);
    window.addEventListener("reel-play", stop);
    return () => window.removeEventListener("reel-play", stop);
  }, [id]);
  const play = () => {
    setOn(true);
    window.dispatchEvent(new CustomEvent("reel-play", { detail: id }));
  };
  return (
    <div className="reel-frame">
      {on ? (
        <iframe
          src={src}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="eager"
        />
      ) : (
        <button type="button" className="reel-poster" onClick={play} aria-label={`Play ${title}`}>
          {cover ? <Image src={cover} alt="" fill sizes="(max-width: 40rem) 90vw, 28rem" /> : <span className="reel-poster-blank">{title}</span>}
          <span className="reel-play" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="reel-poster-label">Play on {name}</span>
        </button>
      )}
      <a className="reel-open" href={url} target="_blank" rel="noopener noreferrer">
        Open on {name}
      </a>
    </div>
  );
}
