export const ACTIVITY_IDS = [
  "mouse-mission", // no longer a game; kept so older saves still load
  "screen-explorer",
  "postbox",
  "road-sweeper",
  "over-the-edge",
  "colour-pots",
  "target-stall",
] as const;

export type ActivityId = (typeof ACTIVITY_IDS)[number];

export type ActivityRecord = {
  gameId: ActivityId;
  stage: number;
  rounds: number;
};

export function isActivityId(value: unknown): value is ActivityId {
  return typeof value === "string" && (ACTIVITY_IDS as readonly string[]).includes(value);
}

/** Missing progress is a new player. A present but broken list is rejected. */
export function clampActivities(value: unknown): ActivityRecord[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return null;
  const seen = new Set<string>();
  const clean: ActivityRecord[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const record = item as Record<string, unknown>;
    const stage = record.stage;
    const rounds = record.rounds;
    if (!isActivityId(record.gameId) || seen.has(record.gameId)) return null;
    if (typeof stage !== "number" || !Number.isInteger(stage) || stage < 1 || stage > 12) return null;
    if (typeof rounds !== "number" || !Number.isInteger(rounds) || rounds < 0 || rounds > 100000) return null;
    seen.add(record.gameId);
    clean.push({ gameId: record.gameId, stage, rounds });
  }
  return clean;
}

export function mergeActivities(left: ActivityRecord[], right: ActivityRecord[]): ActivityRecord[] {
  const map = new Map<ActivityId, ActivityRecord>();
  for (const record of [...left, ...right]) {
    const existing = map.get(record.gameId);
    if (!existing) {
      map.set(record.gameId, record);
      continue;
    }
    map.set(record.gameId, {
      gameId: record.gameId,
      stage: Math.max(existing.stage, record.stage),
      rounds: Math.max(existing.rounds, record.rounds),
    });
  }
  return [...map.values()];
}
