import { GAMES, GAMES_NAME, GAMES_PATH } from "../games/catalog";
import { courseGroups, getLesson } from "../lessons/courses";
import { SCENARIOS } from "../scenarios/scenarios";
import type { StepsLink } from "./types";

export type ActivityKind = "course" | "lesson" | "game" | "scenario" | "page";

export type Activity = {
  id: string;
  kind: ActivityKind;
  title: string;
  summary: string;
  href: string;
};

const LESSON_IDS = [
  "computer",
  "mouse",
  "put-in-place",
  "keyboard",
  "characters",
  "internet",
  "email",
  "forms",
  "shopping",
  "safety",
  "playground",
] as const;

function build(): Map<string, Activity> {
  const items: Activity[] = [];

  for (const course of courseGroups) {
    items.push({
      id: `course:${course.id}`,
      kind: "course",
      title: course.title,
      summary: course.description,
      href: `/courses/${course.id}/`,
    });
  }

  for (const lessonId of LESSON_IDS) {
    const lesson = getLesson(lessonId);
    if (!lesson) continue;
    items.push({
      id: `lesson:${lesson.id}`,
      kind: "lesson",
      title: lesson.title,
      summary: lesson.description,
      href: `/?course=${lesson.id}`,
    });
  }

  for (const game of GAMES) {
    if (game.status !== "play" || !game.href) continue;
    items.push({
      id: `game:${game.id}`,
      kind: "game",
      title: game.title,
      summary: game.summary,
      href: game.href,
    });
  }

  for (const scenario of SCENARIOS) {
    items.push({
      id: `scenario:${scenario.id}`,
      kind: "scenario",
      title: scenario.name,
      summary: scenario.summary,
      href: scenario.href,
    });
  }

  items.push(
    {
      id: "page:courses",
      kind: "page",
      title: "All courses",
      summary: "Every ComputerSteps course.",
      href: "/courses/",
    },
    {
      id: "page:games",
      kind: "page",
      title: GAMES_NAME,
      summary: "Keyboard, mouse, and other practice games. There is no timer.",
      href: GAMES_PATH,
    },
    {
      id: "page:scenarios",
      kind: "page",
      title: "Scenarios",
      summary: "Pretend Westford websites for practising a whole task.",
      href: "/scenarios/",
    },
    {
      id: "page:libraries",
      kind: "page",
      title: "For libraries and tutors",
      summary: "A note for people using ComputerSteps with learners.",
      href: "/for-libraries/",
    },
  );

  return new Map(items.map((item) => [item.id, item]));
}

let cached: Map<string, Activity> | null = null;

export function activityCatalog(): Map<string, Activity> {
  if (!cached) cached = build();
  return cached;
}

export function activity(id: string): Activity | undefined {
  return activityCatalog().get(id);
}

export function linksFor(ids: readonly string[]): StepsLink[] {
  const links: StepsLink[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    const item = activity(id);
    if (!item || seen.has(item.href)) continue;
    seen.add(item.href);
    links.push({ label: item.title, href: item.href });
  }
  return links;
}
