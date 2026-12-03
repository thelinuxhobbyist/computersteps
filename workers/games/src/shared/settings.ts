export const TEXT_SCALES = ["large", "larger", "largest"] as const;
export const CONTRASTS = ["standard", "high"] as const;
export const RACE_PACES = ["steady", "slow"] as const;

export type TextScale = (typeof TEXT_SCALES)[number];
export type Contrast = (typeof CONTRASTS)[number];
export type RacePace = (typeof RACE_PACES)[number];

export function isTextScale(value: unknown): value is TextScale {
  return typeof value === "string" && TEXT_SCALES.some((scale) => scale === value);
}

export function isContrast(value: unknown): value is Contrast {
  return typeof value === "string" && CONTRASTS.some((contrast) => contrast === value);
}

export function isRacePace(value: unknown): value is RacePace {
  return typeof value === "string" && RACE_PACES.some((pace) => pace === value);
}

const PLAYER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isPlayerId(value: string): boolean {
  return PLAYER_ID.test(value);
}
