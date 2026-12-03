import { clampActivities, isActivityId, mergeActivities, type ActivityId, type ActivityRecord } from "./activities";
import { clampQuest, mergeQuest, questLevel, type QuestRecord } from "./quest";
import { clampRace, furtherRace, type RaceProgress } from "./racers";
import { isContrast, isPlayerId, isRacePace, isTextScale, type Contrast, type RacePace, type TextScale } from "./settings";

export type Journal =
  | { kind: "quest"; levelId: string; score: number; misses: number }
  | { kind: "race"; bothMoved: boolean; winner: string }
  | { kind: "activity"; gameId: ActivityId; stage: number; rounds: number };

export type PlayerState = {
  playerId: string;
  soundOn: boolean;
  textScale: TextScale;
  contrast: Contrast;
  racePace: RacePace;
  quest: QuestRecord[];
  race: RaceProgress;
  activities: ActivityRecord[];
};

export function freshRace(): RaceProgress {
  return { tier: 1, racesAtTier: 0, racesTotal: 0 };
}

export function mergeSaves(local: PlayerState, remote: PlayerState): PlayerState {
  return {
    playerId: local.playerId,
    soundOn: local.soundOn,
    textScale: local.textScale,
    contrast: local.contrast,
    racePace: local.racePace,
    quest: mergeQuest(local.quest, remote.quest),
    race: furtherRace(local.race, remote.race),
    activities: mergeActivities(local.activities, remote.activities),
  };
}

export function parseJournal(value: unknown): Journal | null {
  if (!value || typeof value !== "object") return null;
  const body = value as Record<string, unknown>;
  if (body.kind === "quest") {
    if (typeof body.levelId !== "string" || !questLevel(body.levelId)) return null;
    if (!Number.isInteger(body.score) || !Number.isInteger(body.misses)) return null;
    return { kind: "quest", levelId: body.levelId, score: body.score as number, misses: body.misses as number };
  }
  if (body.kind === "race") {
    if (typeof body.bothMoved !== "boolean" || typeof body.winner !== "string" || body.winner.length > 2) return null;
    return { kind: "race", bothMoved: body.bothMoved, winner: body.winner };
  }
  if (body.kind === "activity") {
    const stage = body.stage;
    const rounds = body.rounds;
    if (!isActivityId(body.gameId)) return null;
    if (typeof stage !== "number" || !Number.isInteger(stage) || stage < 1 || stage > 12) return null;
    if (typeof rounds !== "number" || !Number.isInteger(rounds) || rounds < 0 || rounds > 100000) return null;
    return { kind: "activity", gameId: body.gameId, stage, rounds };
  }
  return null;
}

export function parsePlayerState(playerId: string, body: unknown): PlayerState | null {
  if (!isPlayerId(playerId) || !body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  if (typeof record.soundOn !== "boolean") return null;
  if (!isTextScale(record.textScale) || !isContrast(record.contrast) || !isRacePace(record.racePace)) return null;
  const quest = clampQuest(record.quest);
  const race = clampRace(record.race);
  const activities = clampActivities(record.activities);
  if (!quest || !race || !activities) return null;
  return {
    playerId,
    soundOn: record.soundOn,
    textScale: record.textScale,
    contrast: record.contrast,
    racePace: record.racePace,
    quest,
    race,
    activities,
  };
}
