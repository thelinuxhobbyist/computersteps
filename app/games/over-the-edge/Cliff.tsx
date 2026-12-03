"use client";

import { useEffect, useRef } from "react";
import GameFrame from "../GameFrame";
import SetBreak from "../SetBreak";
import { useLetterRound, type LetterSet } from "../useLetterRound";

function again(items: readonly string[]): string[] {
  return [...items, ...items, ...items];
}

const SETS: readonly LetterSet[] = [
  {
    title: "Middle keys",
    intro: "Press the key on the tile and it goes over the cliff. The same keys come back.",
    items: again(["g", "h", "t", "y", "b", "n", "v", "u"]),
  },
  {
    title: "More letters",
    intro: "Same idea, with a longer run of letters. They come around again.",
    items: again(["e", "r", "i", "o", "w", "q", "z", "x", "c", "m"]),
  },
  {
    title: "Symbols",
    intro: "These symbols are on the keyboard without Shift. They come around again.",
    items: again(["-", "=", ";", "'", ",", ".", "/", "[", "]"]),
  },
  {
    title: "With Shift",
    intro: "Hold Shift down, then press the other key. The same symbols come back.",
    shift: true,
    items: again(["!", "£", "$", "%", "&", "@", "?"]),
  },
];

export default function Cliff() {
  const play = useLetterRound(SETS, "over-the-edge");
  const again = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (play.phase === "done") again.current?.focus();
  }, [play.phase, play.run]);

  return (
    <GameFrame title="Over the Edge" shellClass="cliff-shell" save={play.save} onChange={play.changeSettings}>
      {play.phase === "done" ? (
        <SetBreak
          buttonRef={again}
          title={`${play.setTitle} went over`}
          body={
            play.hasNext
              ? `${play.nextTitle} is next. ${play.nextIntro}`
              : "Every tile has gone over. You can send them again, or go back to the other games."
          }
          primary={play.hasNext ? `Continue to ${play.nextTitle}` : "Play again"}
          onPrimary={play.hasNext ? play.nextRun : play.replay}
        />
      ) : (
        <section className="scene" aria-label="Cliff">
          <p className="scene-status">{play.setTitle}</p>
          <h1 className="scene-title">{play.phase === "flight" ? "Over it goes" : `Press ${play.shown}`}</h1>
          <p className="scene-guide" aria-live="polite">
            {play.guide}
          </p>
          <div className={`cliff-view ${play.phase === "flight" ? "is-flight" : ""}`}>
            <div className="cliff-sky" />
            <div className="cliff-sea" />
            <div className="cliff-face" />
            <div className="cliff-grass" />
            <div
              key={`${play.run}-${play.index}`}
              className={`cliff-tile ${play.phase === "flight" ? "is-gone" : ""} ${play.phase === "miss" ? "is-miss" : ""}`}
            >
              <span className="flight-letter">{play.shown}</span>
            </div>
            <div className="cliff-splash" aria-hidden="true" />
          </div>
        </section>
      )}
    </GameFrame>
  );
}
