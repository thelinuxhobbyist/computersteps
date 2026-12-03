"use client";

import { useEffect, useRef, useState } from "react";
import type { ActivityId } from "../../workers/games/src/shared/activities";
import { ignoresCase, matchesProducedCharacter, shownKey } from "../../workers/games/src/shared/keys";
import type { PlayerState } from "../../workers/games/src/shared/player";
import { loadSave } from "./api";
import { playSound } from "./audio";
import { noteActivity } from "./progress";
import { useGamesSave } from "./useGamesSave";
import { useProducedKey } from "./useKey";

export type LetterSet = {
  title: string;
  intro: string;
  items: readonly string[];
  shift?: boolean;
};

type Phase = "ready" | "flight" | "miss" | "done";

function guideFor(set: LetterSet, index: number, phase: Phase): string {
  const shown = shownKey(set.items[index] ?? "") ?? set.items[index] ?? "";
  const last = index >= set.items.length - 1;
  if (phase === "miss") return `That was a different key. Press ${shown}.`;
  if (phase === "flight") {
    return last ? "Last one on its way. The next step comes up in a moment." : "On its way.";
  }
  if (set.shift) return `Hold Shift, then press the key that makes ${shown}.`;
  if (index === 0) return `${set.intro} Press ${shown}.`;
  if (last) return `Last one in this set. Press ${shown}. Then you can continue.`;
  return `Press ${shown}.`;
}

export function useLetterRound(sets: readonly LetterSet[], gameId: ActivityId) {
  const { save, update } = useGamesSave();
  const [run, setRun] = useState(0);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const snap = useRef({ run, index });
  const lock = useRef(false);
  const timer = useRef<number | null>(null);
  const set = sets[run] ?? sets[0];
  const next = sets[run + 1];

  useEffect(() => {
    snap.current = { run, index };
  }, [run, index]);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const changeSettings = (patch: Partial<Pick<PlayerState, "soundOn" | "textScale" | "contrast" | "racePace">>) => {
    update((current) => ({ ...current, ...patch }));
  };

  const arm = (wait: number, after: () => void) => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      lock.current = false;
      after();
    }, wait);
  };

  useProducedKey(phase === "ready" || phase === "miss", (key) => {
    if (lock.current) return;
    const now = snap.current;
    const currentSet = sets[now.run] ?? sets[0];
    const letters = currentSet?.items ?? [];
    const target = letters[now.index];
    if (!target || !currentSet) return;
    if (!matchesProducedCharacter(target, key, { ignoreCase: ignoresCase(target) })) {
      lock.current = true;
      setPhase("miss");
      playSound("again", loadSave().soundOn);
      arm(700, () => setPhase((current) => (current === "miss" ? "ready" : current)));
      return;
    }
    const indexNow = now.index;
    const runNow = now.run;
    lock.current = true;
    setPhase("flight");
    playSound("move", loadSave().soundOn);
    arm(560, () => {
      const list = sets[runNow]?.items ?? [];
      if (indexNow + 1 >= list.length) {
        setPhase("done");
        playSound("win", loadSave().soundOn);
        try {
          noteActivity(update, gameId, runNow + 1, list.length);
        } catch {
          // The next step still appears if progress cannot be saved.
        }
        return;
      }
      setIndex(indexNow + 1);
      setPhase("ready");
    });
  });

  const replay = () => {
    lock.current = false;
    setRun(0);
    setIndex(0);
    setPhase("ready");
  };

  const nextRun = () => {
    lock.current = false;
    setRun((current) => Math.min(sets.length - 1, current + 1));
    setIndex(0);
    setPhase("ready");
  };

  const items = set?.items ?? [];
  const target = items[index] ?? "";
  return {
    save,
    changeSettings,
    run,
    index,
    total: items.length,
    target,
    shown: shownKey(target) ?? target,
    phase,
    setTitle: set?.title ?? "",
    guide: set ? guideFor(set, index, phase) : "",
    items,
    hasNext: Boolean(next),
    nextTitle: next?.title ?? "",
    nextIntro: next?.intro ?? "",
    replay,
    nextRun,
  };
}
