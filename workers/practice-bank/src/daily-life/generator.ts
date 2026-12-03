import type { DailyLifeCategory } from "../shared/daily-life-types";
import { DAILY_LIFE_SITUATIONS, DAILY_LIFE_TASKS, type DailyLifeSituation, type DailyLifeTaskTemplate } from "./bank";

export type DailyLifeHistory = {
  recentSituationIds: string[];
  recentTaskIds: string[];
  olderTaskIds: string[];
};

export type GeneratedSession = {
  situation: DailyLifeSituation;
  tasks: DailyLifeTaskTemplate[];
};

function shuffle<T>(items: T[], random: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function pickFrom<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

/**
 * Generates a fresh, varied Daily Life session of 5 to 6 tasks across distinct areas of everyday life.
 * Avoids repeating tasks or situations from recent sessions, and frequently weaves in one natural
 * cross-environment dependency pair (e.g. shopping -> check bank transaction, or swim booking -> confirmation email).
 */
export function generateDailyLifeSession(history: DailyLifeHistory, random: () => number): GeneratedSession {
  const recentSituations = new Set(history.recentSituationIds.slice(0, 2));
  const situationPool = DAILY_LIFE_SITUATIONS.filter((item) => !recentSituations.has(item.id));
  const situation = pickFrom(situationPool.length > 0 ? situationPool : DAILY_LIFE_SITUATIONS, random);

  const recentSet = new Set(history.recentTaskIds);
  const olderSet = new Set(history.olderTaskIds);

  const freshnessScore = (task: DailyLifeTaskTemplate): number => {
    if (!recentSet.has(task.id) && !olderSet.has(task.id)) return 0;
    if (!recentSet.has(task.id)) return 1;
    return 2;
  };

  const targetCount = random() < 0.5 ? 5 : 6;
  const chosen: DailyLifeTaskTemplate[] = [];
  const chosenIds = new Set<string>();
  const usedCategories = new Set<DailyLifeCategory>();

  // 50% of sessions include one natural cross-environment dependency pair (prerequisite + follow-up).
  const dependentCandidates = DAILY_LIFE_TASKS.filter((task) => Boolean(task.dependsOnTaskId));
  if (dependentCandidates.length > 0 && random() < 0.55) {
    const sortedPairs = shuffle(dependentCandidates, random).sort((a, b) => freshnessScore(a) - freshnessScore(b));
    const dep = sortedPairs[0];
    const prereq = DAILY_LIFE_TASKS.find((task) => task.id === dep.dependsOnTaskId);
    if (prereq && !recentSet.has(dep.id)) {
      chosen.push(prereq, dep);
      chosenIds.add(prereq.id);
      chosenIds.add(dep.id);
      usedCategories.add(prereq.category);
      usedCategories.add(dep.category);
    }
  }

  // Group standalone tasks by category so every session spans a rich mix of everyday life areas.
  const standalone = DAILY_LIFE_TASKS.filter((task) => !task.dependsOnTaskId && !chosenIds.has(task.id));
  const categories = shuffle(
    Array.from(new Set(standalone.map((task) => task.category))).filter((category) => !usedCategories.has(category)),
    random,
  );

  for (const category of categories) {
    if (chosen.length >= targetCount) break;
    const inCategory = shuffle(
      standalone.filter((task) => task.category === category && !chosenIds.has(task.id)),
      random,
    ).sort((a, b) => freshnessScore(a) - freshnessScore(b));
    const pick = inCategory[0];
    if (!pick) continue;
    chosen.push(pick);
    chosenIds.add(pick.id);
    usedCategories.add(pick.category);
  }

  // Fill any remaining slots if needed.
  if (chosen.length < targetCount) {
    const leftovers = shuffle(
      standalone.filter((task) => !chosenIds.has(task.id)),
      random,
    ).sort((a, b) => freshnessScore(a) - freshnessScore(b));
    for (const pick of leftovers) {
      if (chosen.length >= targetCount) break;
      chosen.push(pick);
      chosenIds.add(pick.id);
    }
  }

  // Keep prerequisites ahead of their dependent tasks while keeping overall order natural.
  const ordered = shuffle(chosen, random);
  const byId = new Map(ordered.map((task) => [task.id, task]));
  const finalOrder: DailyLifeTaskTemplate[] = [];
  const placed = new Set<string>();
  for (const task of ordered) {
    if (placed.has(task.id)) continue;
    if (task.dependsOnTaskId && byId.has(task.dependsOnTaskId) && !placed.has(task.dependsOnTaskId)) {
      finalOrder.push(byId.get(task.dependsOnTaskId)!);
      placed.add(task.dependsOnTaskId);
    }
    finalOrder.push(task);
    placed.add(task.id);
  }

  return { situation, tasks: finalOrder };
}
