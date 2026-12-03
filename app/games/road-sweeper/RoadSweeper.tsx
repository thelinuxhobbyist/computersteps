"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ignoresCase, matchesProducedCharacter, shownKey } from "../../../workers/games/src/shared/keys";
import type { PlayerState } from "../../../workers/games/src/shared/player";
import { loadSave } from "../api";
import { playSound } from "../audio";
import GameFrame from "../GameFrame";
import { noteActivity } from "../progress";
import SetBreak from "../SetBreak";
import { useGamesSave } from "../useGamesSave";

function again(items: readonly string[]): string[] {
  return [...items, ...items];
}

const SETS = [
  {
    title: "The kerb",
    intro: "This is a straight road. The same letters come back.",
    items: again(["a", "s", "d", "f", "j", "k", "l", ";"]),
  },
  {
    title: "The avenue",
    intro: "More letters appear on this straight. They come around again.",
    items: again(["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"]),
  },
  {
    title: "The lane",
    intro: "The bottom-row letters are on this straight. They come around again.",
    items: again(["z", "x", "c", "v", "b", "n", "m"]),
  },
  {
    title: "The high street",
    intro: "Numbers appear on this straight. They come around again.",
    items: again(["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]),
  },
  {
    title: "The signs",
    intro: "Symbols appear on this straight. They come around again.",
    items: again(["-", "=", ";", "'", ",", ".", "/", "[", "]"]),
  },
  {
    title: "Shift litter",
    intro: "These symbols need Shift. They come around again.",
    shift: true,
    items: again(["!", "£", "$", "%", "&", "@", "?"]),
  },
  {
    title: "Mixed litter",
    intro: "Letters, numbers and symbols share this straight. They come around again.",
    items: again(["a", "@", "5", "m", "£", "2", "l", "9", "q", "!", "0", "k"]),
  },
];

type Stretch = (typeof SETS)[number];
type Phase = "ready" | "driving" | "there" | "suck" | "miss" | "done";
type Snap = { run: number; index: number; phase: Phase };

const PLAIN_KEYS = new Set([..."abcdefghijklmnopqrstuvwxyz0123456789-=;',./[]"]);
const DRIVE_MS = 680;

function needsShift(set: Stretch, item: string) {
  return ("shift" in set && set.shift) || !PLAIN_KEYS.has(item);
}

function guideFor(set: Stretch, snap: Snap): string {
  const item = set.items[snap.index] ?? "";
  const shown = shownKey(item) ?? item;
  if (snap.phase === "driving") return "A new piece has appeared. The lorry is driving up to it.";
  if (snap.phase === "suck") return "The brushes have it.";
  if (snap.phase === "miss") return `That was a different key. Press ${shown} and the brushes will take it in.`;
  if (snap.phase === "there") {
    if (needsShift(set, item)) return `Hold Shift, then press the key that makes ${shown}. The brushes take it in.`;
    return `Press ${shown}. The brushes take it in.`;
  }
  if (snap.index === 0) return `${set.intro} Press the up arrow. The lorry drives up the road, and litter appears ahead.`;
  return "Press the up arrow. The next piece appears on the road.";
}

function headingFor(set: Stretch, snap: Snap) {
  if (snap.phase === "suck") return "Taking it in";
  if (snap.phase === "there" || snap.phase === "miss") {
    const item = set.items[snap.index] ?? "";
    return `Press ${shownKey(item) ?? item}`;
  }
  return "Drive";
}

const startSnap = (): Snap => ({ run: 0, index: 0, phase: "ready" });

export default function RoadSweeper() {
  const { save, update } = useGamesSave();
  const [snap, setSnap] = useState<Snap>(startSnap);
  const [climb, setClimb] = useState(0);
  const live = useRef<Snap>(startSnap());
  const driveButton = useRef<HTMLButtonElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);
  const timer = useRef<number | null>(null);
  const updateRef = useRef(update);
  const set = SETS[snap.run] ?? SETS[0];
  const onTheLetter = snap.phase === "driving" || snap.phase === "there" || snap.phase === "miss" || snap.phase === "suck";

  useEffect(() => {
    updateRef.current = update;
  }, [update]);

  useEffect(
    () => () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    if (snap.phase === "done") again.current?.focus();
    if (snap.phase === "ready") driveButton.current?.focus();
  }, [snap.phase, snap.run, snap.index]);

  const commit = (next: Snap) => {
    live.current = next;
    setSnap(next);
  };

  const changeSettings = (patch: Partial<Pick<PlayerState, "soundOn" | "textScale" | "contrast" | "racePace">>) => {
    update((current) => ({ ...current, ...patch }));
  };

  const begin = (run: number) => {
    if (frame.current) cancelAnimationFrame(frame.current);
    if (timer.current !== null) window.clearTimeout(timer.current);
    setClimb(0);
    commit({ run, index: 0, phase: "ready" });
  };

  const drive = useCallback(() => {
    const now = live.current;
    if (now.phase !== "ready") return;
    const next = { ...now, phase: "driving" as const };
    live.current = next;
    setSnap(next);
    setClimb(0);
    playSound("move", loadSave().soundOn);
    const started = performance.now();
    const tick = (time: number) => {
      const t = Math.min(1, (time - started) / DRIVE_MS);
      setClimb(t);
      if (t < 1) {
        frame.current = requestAnimationFrame(tick);
        return;
      }
      frame.current = 0;
      const latest = live.current;
      if (latest.phase !== "driving") return;
      const arrived = { ...latest, phase: "there" as const };
      live.current = arrived;
      setSnap(arrived);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const arrow =
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight" ||
        event.key === "ArrowUp" ||
        event.key === "ArrowDown";
      if (event.key === "ArrowUp") {
        event.preventDefault();
        if (event.repeat) return;
        drive();
        return;
      }
      if (arrow) {
        event.preventDefault();
        return;
      }
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Shift" || event.key === "Tab" || event.key === "Escape") return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      const now = live.current;
      if ((event.key === "Enter" || event.key === " ") && now.phase === "ready") {
        if (target instanceof HTMLElement && target.tagName === "BUTTON") return;
        event.preventDefault();
        drive();
        return;
      }
      if (now.phase !== "there" && now.phase !== "miss") return;
      if (event.key.length !== 1) return;
      const current = SETS[now.run] ?? SETS[0];
      const item = current.items[now.index];
      if (!item) return;
      if (!matchesProducedCharacter(item, event.key, { ignoreCase: ignoresCase(item) })) {
        commit({ ...now, phase: "miss" });
        playSound("again", loadSave().soundOn);
        return;
      }
      const indexNow = now.index;
      const runNow = now.run;
      commit({ ...now, phase: "suck" });
      playSound("move", loadSave().soundOn);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        timer.current = null;
        const latest = live.current;
        if (latest.run !== runNow) return;
        const items = SETS[runNow]?.items ?? [];
        const finished = indexNow + 1 >= items.length;
        commit({ ...latest, index: finished ? indexNow : indexNow + 1, phase: finished ? "done" : "ready" });
        if (!finished) setClimb(0);
        if (!finished) return;
        playSound("win", loadSave().soundOn);
        try {
          noteActivity(updateRef.current, "road-sweeper", runNow + 1, items.length);
        } catch {
          // The next straight still appears if progress cannot be saved.
        }
      }, 520);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drive]);

  const nextSet = SETS[snap.run + 1];
  const shown = shownKey(set.items[snap.index] ?? "") ?? set.items[snap.index];

  return (
    <GameFrame title="Road Sweeper" shellClass="sweep-shell" save={save} onChange={changeSettings}>
      {snap.phase === "done" ? (
        <SetBreak
          buttonRef={again}
          title={`${set.title} is clear`}
          body={
            nextSet
              ? `${nextSet.title} is next. ${nextSet.intro}`
              : "The road is clear. You can sweep it again, or go back to the other games."
          }
          primary={nextSet ? `Continue to ${nextSet.title}` : "Sweep again"}
          onPrimary={() => begin(nextSet ? snap.run + 1 : 0)}
        />
      ) : (
        <section className="scene" aria-label="Road sweeper">
          <p className="scene-status">{set.title}</p>
          <h1 className="scene-title">{headingFor(set, snap)}</h1>
          <p className="scene-guide" aria-live="polite">
            {guideFor(set, snap)}
          </p>
          <div className={`sweep-scene ${onTheLetter ? "is-up" : ""} ${snap.phase === "driving" ? "is-rolling" : ""} ${snap.phase === "suck" ? "is-sucking" : ""}`}>
            <div className="sweep-road" aria-hidden="true">
              <div className="sweep-edge sweep-edge--left" />
              <div className="sweep-edge sweep-edge--right" />
              <div className="sweep-dashes" />
            </div>
            {onTheLetter ? (
              <div
                className={`litter ${snap.phase === "suck" ? "is-taken" : ""} ${snap.phase === "miss" ? "is-miss" : ""} ${snap.phase === "there" || snap.phase === "miss" ? "is-here" : ""}`}
                aria-hidden="true"
              >
                {shown}
              </div>
            ) : null}
            <div
              className="sweeper"
              style={{
                bottom: `${4 + climb * 104}px`,
                transform: `translateX(-50%) scale(${1 - climb * 0.14})`,
              }}
              aria-hidden="true"
            >
              <div className="sweeper-brush sweeper-brush--left" />
              <div className="sweeper-brush sweeper-brush--right" />
              <div className="sweeper-wheel sweeper-wheel--left">
                <span className="sweeper-hub" />
              </div>
              <div className="sweeper-wheel sweeper-wheel--right">
                <span className="sweeper-hub" />
              </div>
              <div className="sweeper-cab">
                <div className="sweeper-beacon" />
                <div className="sweeper-mirror sweeper-mirror--left" />
                <div className="sweeper-mirror sweeper-mirror--right" />
                <div className="sweeper-window" />
              </div>
              <div className="sweeper-hopper">
                <div className="sweeper-light sweeper-light--left" />
                <div className="sweeper-light sweeper-light--right" />
                <div className="sweeper-chevron" />
              </div>
              <div className="sweeper-bumper" />
            </div>
          </div>
          <p className="sweep-keys">
            <span className="keycap">↑</span>
            <span>drives up the road</span>
          </p>
          <button ref={driveButton} type="button" className="btn btn-primary sweep-drive" onClick={drive} disabled={snap.phase !== "ready"}>
            Drive
          </button>
        </section>
      )}
    </GameFrame>
  );
}
