"use client";

import { mergeActivities, type ActivityId } from "../../workers/games/src/shared/activities";
import type { Journal, PlayerState } from "../../workers/games/src/shared/player";
import { loadSave } from "./api";

type Update = (recipe: (current: PlayerState) => PlayerState, journal?: Journal) => void;

export function noteActivity(update: Update, gameId: ActivityId, stage: number, addRounds: number) {
  const existing = (loadSave().activities ?? []).find((item) => item.gameId === gameId);
  const next = {
    gameId,
    stage: Math.max(existing?.stage ?? 0, stage),
    rounds: (existing?.rounds ?? 0) + addRounds,
  };
  update((latest) => ({ ...latest, activities: mergeActivities(latest.activities ?? [], [next]) }), {
    kind: "activity",
    gameId,
    stage: next.stage,
    rounds: next.rounds,
  });
}
