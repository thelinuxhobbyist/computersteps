export type QuestKeySet = "letters" | "numbers" | "symbols" | "shift";

export type QuestLevel = {
  id: string;
  number: number;
  title: string;
  ignoreCase: boolean;
  keys: QuestKeySet;
  prompts: readonly string[];
  instruction: (character: string) => string;
  progress: string;
};

function repeatPrompts(prompts: readonly string[], times: number): string[] {
  return Array.from({ length: times }, () => prompts).flat();
}

export const QUEST_LEVELS: readonly QuestLevel[] = [
  {
    id: "letters",
    number: 1,
    title: "Find the letter",
    ignoreCase: true,
    keys: "letters",
    prompts: repeatPrompts(["A", "L", "S", "K", "D", "J", "F", "H", "G", "E"], 3),
    instruction: (character) => `Find ${character} on your keyboard and press it.`,
    progress: "The same letters come around again. Press each one.",
  },
  {
    id: "numbers",
    number: 2,
    title: "Find the number",
    ignoreCase: false,
    keys: "numbers",
    prompts: repeatPrompts(["1", "5", "0", "7", "3", "9", "2", "8", "4", "6"], 3),
    instruction: (character) => `Find ${character} on your keyboard and press it.`,
    progress: "The same numbers come around again. Press each one.",
  },
  {
    id: "symbols",
    number: 3,
    title: "Find the symbol",
    ignoreCase: false,
    keys: "symbols",
    prompts: repeatPrompts(["-", ".", ",", "/", "#", "'", ";", "="], 3),
    instruction: () => "Find this symbol on your keyboard and press it.",
    progress: "The same symbols come around again. Press each one.",
  },
  {
    id: "shift",
    number: 4,
    title: "Two keys together",
    ignoreCase: false,
    keys: "shift",
    prompts: repeatPrompts(["@", "£", "!", "?", "$", "%", "&", "@"], 3),
    instruction: () => "Hold Shift, then press another key.",
    progress: "The same symbols come around again. Hold Shift, then press the other key.",
  },
];

export type QuestRecord = {
  levelId: string;
  score: number;
  misses: number;
  completed: boolean;
};

export function questLevel(levelId: string): QuestLevel | undefined {
  return QUEST_LEVELS.find((level) => level.id === levelId);
}

export function pointsForPrompt(missesOnPrompt: number): number {
  return missesOnPrompt > 0 ? 5 : 10;
}

export function completedLevelIds(quest: readonly QuestRecord[]): string[] {
  return quest.filter((record) => record.completed).map((record) => record.levelId);
}

export function isLevelUnlocked(levelId: string, quest: readonly QuestRecord[]): boolean {
  const index = QUEST_LEVELS.findIndex((level) => level.id === levelId);
  if (index < 0) return false;
  if (index === 0) return true;
  return completedLevelIds(quest).includes(QUEST_LEVELS[index - 1].id);
}

export function nextQuestLevel(levelId: string): QuestLevel | undefined {
  const index = QUEST_LEVELS.findIndex((level) => level.id === levelId);
  return QUEST_LEVELS[index + 1];
}

export function clampQuest(value: unknown): QuestRecord[] | null {
  if (!Array.isArray(value) || value.length > QUEST_LEVELS.length) return null;
  const seen = new Set<string>();
  const clean: QuestRecord[] = [];

  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const record = item as Record<string, unknown>;
    const level = typeof record.levelId === "string" ? questLevel(record.levelId) : undefined;
    if (!level || seen.has(level.id)) return null;
    if (typeof record.completed !== "boolean") return null;
    if (!Number.isInteger(record.score) || (record.score as number) < 0 || (record.score as number) > level.prompts.length * 10) {
      return null;
    }
    if (!Number.isInteger(record.misses) || (record.misses as number) < 0 || (record.misses as number) > 500) return null;
    seen.add(level.id);
    clean.push({
      levelId: level.id,
      score: record.score as number,
      misses: record.misses as number,
      completed: record.completed,
    });
  }

  return clean;
}

export function mergeQuest(left: readonly QuestRecord[], right: readonly QuestRecord[]): QuestRecord[] {
  const byId = new Map<string, QuestRecord>();
  for (const record of [...left, ...right]) {
    if (!questLevel(record.levelId)) continue;
    const existing = byId.get(record.levelId);
    if (!existing) {
      byId.set(record.levelId, record);
      continue;
    }
    const leftWins = existing.score >= record.score;
    byId.set(record.levelId, {
      levelId: record.levelId,
      completed: existing.completed || record.completed,
      score: Math.max(existing.score, record.score),
      misses: leftWins ? existing.misses : record.misses,
    });
  }
  return QUEST_LEVELS.map((level) => byId.get(level.id)).filter((record): record is QuestRecord => Boolean(record));
}
