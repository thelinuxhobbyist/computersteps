import type { RacePace } from "./settings";

export const MAX_TIER = 6;
export const RACES_TO_ADVANCE = 3;

export type RaceTier = {
  tier: number;
  name: string;
  pool: readonly string[];
};

export const RACE_TIERS: readonly RaceTier[] = [
  { tier: 1, name: "Letters", pool: ["a", "s", "d", "f", "j", "k", "l", "e"] },
  { tier: 2, name: "More letters", pool: ["q", "w", "r", "t", "y", "u", "i", "o", "p", "g", "h", "z", "x", "c", "v", "b", "n", "m"] },
  { tier: 3, name: "Numbers", pool: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] },
  { tier: 4, name: "Capitals", pool: ["A", "S", "D", "F", "J", "K", "L", "E"] },
  { tier: 5, name: "Symbols", pool: ["@", "£", "#", "%", "&", "?", "!", "$"] },
  { tier: 6, name: "Mixed", pool: ["b", "T", "4", "@", "£", "m", "7", "?", "G", "#"] },
];

export type RaceProgress = {
  tier: number;
  racesAtTier: number;
  racesTotal: number;
};

export function raceTier(tier: number): RaceTier {
  return RACE_TIERS.find((item) => item.tier === tier) ?? RACE_TIERS[0];
}

export function stepsForPace(pace: RacePace): number {
  return pace === "slow" ? 9 : 5;
}

export function pickPair(pool: readonly string[], random: () => number): [string, string] {
  const firstIndex = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  let secondIndex = firstIndex;
  while (secondIndex === firstIndex) {
    secondIndex = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  }
  return [pool[firstIndex], pool[secondIndex]];
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    const current = copy[index];
    copy[index] = copy[swap];
    copy[swap] = current;
  }
  return copy;
}

/** Deal two different letters, using every letter in the set before any letter comes back. */
export function dealPair(
  pool: readonly string[],
  deck: readonly string[],
  random: () => number,
): { pair: [string, string]; deck: string[] } {
  const allowed = new Set(pool);
  const matches = deck.length > 0 && deck.every((letter) => allowed.has(letter));
  let remaining = matches ? [...deck] : shuffle(pool, random);
  if (remaining.length < 2) {
    const carried = remaining[0];
    const rest = shuffle(pool.filter((letter) => letter !== carried), random);
    remaining = carried ? [carried, ...rest] : shuffle(pool, random);
  }
  const first = remaining[0];
  const second = remaining[1] === first
    ? remaining.find((letter) => letter !== first) ?? remaining[1]
    : remaining[1];
  const unused = remaining.filter((letter) => letter !== first && letter !== second);
  return { pair: [first, second], deck: unused };
}

export function applyRace(progress: RaceProgress, bothMoved: boolean): RaceProgress {
  const racesTotal = progress.racesTotal + 1;
  if (!bothMoved) return { ...progress, racesTotal };
  if (progress.tier >= MAX_TIER) {
    return { tier: MAX_TIER, racesAtTier: progress.racesAtTier + 1, racesTotal };
  }
  const racesAtTier = progress.racesAtTier + 1;
  if (racesAtTier >= RACES_TO_ADVANCE) return { tier: progress.tier + 1, racesAtTier: 0, racesTotal };
  return { tier: progress.tier, racesAtTier, racesTotal };
}

export function furtherRace(left: RaceProgress, right: RaceProgress): RaceProgress {
  const rightAhead = right.tier > left.tier || (right.tier === left.tier && right.racesAtTier > left.racesAtTier);
  const ahead = rightAhead ? right : left;
  return {
    tier: ahead.tier,
    racesAtTier: ahead.racesAtTier,
    racesTotal: Math.max(left.racesTotal, right.racesTotal),
  };
}

export function clampRace(value: unknown): RaceProgress | null {
  if (!value || typeof value !== "object") return null;
  const race = value as Record<string, unknown>;
  const tier = race.tier;
  const racesAtTier = race.racesAtTier;
  const racesTotal = race.racesTotal;
  if (!Number.isInteger(tier) || (tier as number) < 1 || (tier as number) > MAX_TIER) return null;
  if (!Number.isInteger(racesAtTier) || (racesAtTier as number) < 0 || (racesAtTier as number) > 100000) return null;
  if (!Number.isInteger(racesTotal) || (racesTotal as number) < 0 || (racesTotal as number) > 100000) return null;
  if ((racesTotal as number) < (racesAtTier as number)) return null;
  if ((racesTotal as number) < ((tier as number) - 1) * RACES_TO_ADVANCE) return null;
  return { tier: tier as number, racesAtTier: racesAtTier as number, racesTotal: racesTotal as number };
}
