"use client";

import type { Act } from "../kit/act";
import { Bubble, Stamp, Thread } from "../kit/messages";
import { Swap } from "../kit/motion/Swap";
import { Avatar } from "../kit/parts/Avatar";
import { Phone } from "../kit/phone";
import { Stage } from "../kit/stage";
import "./hermes.css";

// Hermes in Telegram on an iPhone, built on the kit's `telegram` example: the
// phone runs off the top of the stage, so the newest messages are the picture.
//
// Four beats, all from the Hermes case study (src/data/projects.ts, entry-hermes):
//   1. Context: yesterday's post went out; today a raw clip landed in Drive.
//   2. The bot works on it: typing dots grow into "Cut, subtitled, captioned".
//   3. The reel comes back with its subtitles burned in, and the approval keys.
//   4. One tap on Approve: the keys fold into the posting slot.
// Hold the finished thread. It plays once; sent messages never rewind.
//
// Real strings: the dates, the five messages, the subtitle, the keys and the slot.

type S = { status: "none" | "typing" | "done"; reel: boolean; approved: boolean };

const initial: S = { status: "none", reel: false, approved: false };
const poster: S = { status: "done", reel: true, approved: true };

// Where the finger rests between taps, in stage pixels (beside the composer)
const REST = { wide: { x: 300, y: 470 }, compact: { x: 290, y: 440 } };

async function script(a: Act<S>) {
  await a.wait(1300);
  a.mark("work");
  await a.set({ status: "typing" });
  await a.wait(2000);
  await a.set({ status: "done" });
  await a.wait(1300);
  a.mark("reel");
  await a.set({ reel: true });
  await a.wait(2200);
  a.mark("approve");
  await a.click({ at: "approve", x: 0.5, y: 0.5 });
  await a.set({ approved: true });
  await a.wait(3200);
  a.mark("done");
}

const Meta = ({ time }: { time: string }) => <span className="hm-meta">{time}</span>;

/** A video message: the frame, Telegram's play button and the length in a pill. */
function Clip({ length, raw, children }: { length: string; raw?: boolean; children?: React.ReactNode }) {
  return (
    <span className="hm-clip" data-raw={raw || undefined}>
      {/* decorative inside an illustration; the figure around the stage carries the description */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/portrait-hero.webp" width={216} height={raw ? 150 : 232} alt="" />
      <span className="hm-clip__len">{length}</span>
      {raw && (
        <span className="hm-clip__play">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
            <path d="M8.5 5.6v12.8a.8.8 0 0 0 1.2.7l10.4-6.4a.8.8 0 0 0 0-1.4L9.7 4.9a.8.8 0 0 0-1.2.7Z" fill="currentColor" />
          </svg>
        </span>
      )}
      {children}
    </span>
  );
}

const Back = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
    <path d="M14.5 5 7.5 12l7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Attach = () => (
  <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden>
    <path d="M19.6 11.4 12 19a5 5 0 0 1-7.1-7.1l8-8a3.4 3.4 0 0 1 4.8 4.8l-7.9 7.9a1.7 1.7 0 0 1-2.4-2.4l7.2-7.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Mic = () => (
  <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden>
    <rect x="8.6" y="2.6" width="6.8" height="12" rx="3.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path d="M5.4 11a6.6 6.6 0 0 0 13.2 0M12 17.6v3.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export function HermesDemo() {
  return (
    <Stage<S>
      width={400}
      height={520}
      compact={{ below: 400, width: 358, height: 480 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      accent="#2383e2"
      cursor={{ at: REST, style: "touch" }}
      className="hm"
    >
      {(s, _rect, layout) => (
        <Phone width={layout === "compact" ? 330 : 340} className="hm-phone">
          <div className="hm-paper" aria-hidden />
          <header className="hm-head">
            <span className="hm-glass hm-back">
              <Back />
            </span>
            <span className="hm-glass hm-title">
              <span className="hm-name">Hermes</span>
              <span className="hm-status">bot</span>
            </span>
            <Avatar name="Hermes" size={48} style={{ background: "linear-gradient(#5aa7f2, #2383e2)" }} />
          </header>

          <Thread className="hm-thread">
            <Stamp className="hm-date">Yesterday</Stamp>
            <Bubble from="them">
              Posted to Instagram and TikTok
              <Meta time="10:00" />
            </Bubble>
            <Stamp className="hm-date">Today</Stamp>
            <Bubble from="them" className="hm-media">
              <Clip length="0:58" raw />
              <span className="hm-cap">
                New clip in Drive
                <Meta time="9:38" />
              </span>
            </Bubble>
            {s.status !== "none" && (
              <Bubble from="them" typing={s.status === "typing"}>
                Cut, subtitled, captioned
                <Meta time="9:41" />
              </Bubble>
            )}
            {s.reel && (
              <Bubble from="them" className="hm-media">
                <Clip length="0:34">
                  <span className="hm-sub">
                    I build the
                    <br />
                    <b>boring</b> half
                  </span>
                </Clip>
                <span className="hm-cap">
                  Reel ready
                  <Meta time="9:41" />
                </span>
              </Bubble>
            )}
            {s.reel && (
              <Bubble from="them" className="hm-keys">
                <span className="hm-keyrow" data-done={s.approved || undefined}>
                  <span className="hm-key hm-key--go" data-target="approve">
                    <Swap id={s.approved ? "slot" : "go"}>{s.approved ? "✅ Scheduled · Tue 10:00" : "✅ Approve"}</Swap>
                  </span>
                  <span className="hm-key hm-key--fold">✏️ Edit</span>
                  <span className="hm-key hm-key--fold hm-key--info">ℹ️</span>
                </span>
              </Bubble>
            )}
          </Thread>

          <div className="hm-compose">
            <span className="hm-glass hm-round">
              <Attach />
            </span>
            <span className="hm-glass hm-field">Message</span>
            <span className="hm-glass hm-round">
              <Mic />
            </span>
          </div>
        </Phone>
      )}
    </Stage>
  );
}
