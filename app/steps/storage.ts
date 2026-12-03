import { isLanguageId, type LanguageId } from "./text";

const LANGUAGE_KEY = "computer-steps:steps-language";
const HIDDEN_KEY = "computer-steps:steps-hidden";
const HELLO_KEY = "computer-steps:steps-hello";
const GAMES_KEY = "computer-steps:games";
const GAMES_EVENT = "computer-steps:games-save";

export { GAMES_EVENT };

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function readLanguage(): LanguageId | null {
  const value = read(LANGUAGE_KEY);
  return value && isLanguageId(value) ? value : null;
}

export function writeLanguage(language: LanguageId) {
  try {
    window.localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // Private browsing can block storage. The choice still lasts for this visit.
  }
}

export function readHidden(): boolean {
  return read(HIDDEN_KEY) === "1";
}

export function writeHidden(hidden: boolean) {
  try {
    if (hidden) window.localStorage.setItem(HIDDEN_KEY, "1");
    else window.localStorage.removeItem(HIDDEN_KEY);
  } catch {
    // The button still hides Steps until the page is reloaded.
  }
}

export function readHelloDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(HELLO_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissHello() {
  try {
    window.sessionStorage.setItem(HELLO_KEY, "1");
  } catch {
    // The greeting can return on the next page load. That is harmless.
  }
}

/** Game activity ids already practised on this device. Read-only, so opening Steps does not create a save. */
export function readPractisedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(GAMES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return [];
    const activities = (parsed as { activities?: unknown }).activities;
    if (!Array.isArray(activities)) return [];
    const ids: string[] = [];
    for (const item of activities) {
      if (!item || typeof item !== "object") continue;
      const record = item as { gameId?: unknown; rounds?: unknown; stage?: unknown };
      if (typeof record.gameId !== "string") continue;
      const rounds = typeof record.rounds === "number" ? record.rounds : 0;
      const stage = typeof record.stage === "number" ? record.stage : 0;
      if (rounds > 0 || stage > 0) ids.push(`game:${record.gameId}`);
    }
    return ids;
  } catch {
    return [];
  }
}
