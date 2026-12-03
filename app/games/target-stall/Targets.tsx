"use client";

import { useEffect, useRef, useState } from "react";
import { ignoresCase, matchesProducedCharacter, shownKey } from "../../../workers/games/src/shared/keys";
import { loadSave } from "../api";
import { playSound } from "../audio";
import GameFrame from "../GameFrame";
import { noteActivity } from "../progress";
import SetBreak from "../SetBreak";
import { useGamesSave } from "../useGamesSave";
import { useProducedKey } from "../useKey";

const PLATES: readonly (readonly string[])[] = [
  ["a", "s", "d"],
  ["f", "j", "k"],
  ["l", "g", "h"],
  ["q", "w", "e"],
  ["r", "t", "y"],
  ["u", "i", "o"],
  ["z", "x", "c"],
  ["v", "b", "n"],
  ["m", "p", "1"],
  ["5", "7", "0"],
  ["2", "4", "6"],
  ["8", "9", "3"],
] as const;

const WAVES = [...PLATES, ...PLATES, ...PLATES];

export default function Targets() {
  const { save, update } = useGamesSave();
  const [wave, setWave] = useState(0);
  const [gone, setGone] = useState<string[]>([]);
  const [falling, setFalling] = useState<string | null>(null);
  const [miss, setMiss] = useState(false);
  const [done, setDone] = useState(false);
  const again = useRef<HTMLButtonElement>(null);
  const lock = useRef(false);
  const goneRef = useRef(gone);
  const waveRef = useRef(wave);
  const timer = useRef<number | null>(null);
  const layout = WAVES[wave] ?? WAVES[0];
  const standing = layout.filter((letter) => !gone.includes(letter) && letter !== falling);
  const guide = done
    ? ""
    : miss
      ? "That letter is not on a plate. Press one that is still up."
      : falling
        ? "Hit."
        : standing.length === 1
          ? `Last plate in this round. Press ${shownKey(standing[0] ?? "")}.`
          : wave === 0 && gone.length === 0
            ? "Three plates are up. Press the letter on the plate you want to hit."
            : "Press any letter that is still on a plate.";

  useEffect(() => {
    goneRef.current = gone;
    waveRef.current = wave;
  }, [gone, wave]);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    if (done) again.current?.focus();
  }, [done]);

  const changeSettings = (patch: Partial<Pick<NonNullable<typeof save>, "soundOn" | "textScale" | "contrast" | "racePace">>) => {
    update((current) => ({ ...current, ...patch }));
  };

  useProducedKey(!done && falling === null, (key) => {
    if (lock.current) return;
    const plates = layout.filter((letter) => !gone.includes(letter));
    const match = plates.find((letter) => matchesProducedCharacter(letter, key, { ignoreCase: ignoresCase(letter) }));
    if (!match) {
      if (key.length === 1) {
        setMiss(true);
        playSound("again", loadSave().soundOn);
        window.setTimeout(() => setMiss(false), 700);
      }
      return;
    }
    const waveNow = wave;
    lock.current = true;
    setFalling(match);
    setMiss(false);
    playSound("move", loadSave().soundOn);
    timer.current = window.setTimeout(() => {
      const nextGone = [...goneRef.current, match];
      setFalling(null);
      lock.current = false;
      if (nextGone.length >= (WAVES[waveNow]?.length ?? 0)) {
        if (waveNow + 1 >= WAVES.length) {
          setDone(true);
          playSound("win", loadSave().soundOn);
          try {
            noteActivity(update, "target-stall", 12, WAVES.length);
          } catch {
            // The next step still appears if progress cannot be saved.
          }
          return;
        }
        setWave(waveNow + 1);
        setGone([]);
        playSound("success", loadSave().soundOn);
        try {
          noteActivity(update, "target-stall", Math.min(12, waveNow + 1), 1);
        } catch {
          // The next plates still appear if progress cannot be saved.
        }
        return;
      }
      setGone(nextGone);
    }, 420);
  });

  const replay = () => {
    lock.current = false;
    setWave(0);
    setGone([]);
    setFalling(null);
    setMiss(false);
    setDone(false);
  };

  return (
    <GameFrame title="Target Stall" shellClass="stall-shell" save={save} onChange={changeSettings}>
      {done ? (
        <SetBreak
          buttonRef={again}
          title="Stall cleared"
          body="Every plate has dropped. You can play the stall again, or go back to the other games."
          primary="Play again"
          onPrimary={replay}
        />
      ) : (
        <section className="scene" aria-label="Target stall">
          <p className="scene-status">Target stall</p>
          <h1 className="scene-title">Press a letter on a plate</h1>
          <p className="scene-guide" aria-live="polite">
            {guide}
          </p>
          <div className="stall">
            <div className="stall-plates">
              {layout.map((letter) => (
                <div key={letter} className="stall-slot">
                  {gone.includes(letter) ? null : (
                    <div className={`plate ${falling === letter ? "is-down" : ""}`}>
                      <span className="flight-letter">{shownKey(letter)}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className={`stall-ball ${miss ? "is-miss" : ""} ${falling ? `is-${layout.indexOf(falling)}` : ""}`} />
          </div>
        </section>
      )}
    </GameFrame>
  );
}
