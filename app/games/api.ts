import { freshRace, parsePlayerState, type Journal, type PlayerState } from "../../workers/games/src/shared/player";

const SAVE_EVENT = "computer-steps:games-save";
const SERVER_PLAYER_ID = "00000000-0000-4000-8000-000000000000";

const serverSave: PlayerState = {
  playerId: SERVER_PLAYER_ID,
  soundOn: true,
  textScale: "large",
  contrast: "standard",
  racePace: "steady",
  quest: [],
  race: freshRace(),
  activities: [],
};

let snapshot: PlayerState | null = null;

const DEFAULT_GAMES_URL = "https://tutri-games.yama-builds.workers.dev";

export const GAMES_API_URL = (process.env.NEXT_PUBLIC_GAMES_URL || DEFAULT_GAMES_URL).replace(/\/$/, "");

const STORAGE_KEY = "computer-steps:games";

export function createSave(): PlayerState {
  return {
    playerId: crypto.randomUUID(),
    soundOn: true,
    textScale: "large",
    contrast: "standard",
    racePace: "steady",
    quest: [],
    race: freshRace(),
    activities: [],
  };
}

export function isStoredPlayer(state: PlayerState): boolean {
  return state.playerId !== SERVER_PLAYER_ID;
}

export function serverSaveSnapshot(): PlayerState {
  return serverSave;
}

function readStoredSave(): PlayerState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as Record<string, unknown>;
    const playerId = typeof record.playerId === "string" ? record.playerId : "";
    const state = parsePlayerState(playerId, record);
    if (!state || !isStoredPlayer(state)) return null;
    return state;
  } catch {
    return null;
  }
}

export function loadSave(): PlayerState {
  if (snapshot) return snapshot;
  snapshot = readStoredSave() ?? createSave();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Private browsing can block storage. The game still plays for this visit.
  }
  return snapshot;
}

export function writeSave(state: PlayerState) {
  snapshot = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing can block storage. The game still plays for this visit.
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(SAVE_EVENT));
}

export function subscribeSave(callback: () => void) {
  window.addEventListener(SAVE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SAVE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

async function readPlayer(response: Response): Promise<PlayerState | null> {
  const body: unknown = await response.json().catch(() => null);
  if (!body || typeof body !== "object") return null;
  const player = (body as { player?: unknown }).player;
  if (!player || typeof player !== "object") return null;
  const record = player as Record<string, unknown>;
  const playerId = typeof record.playerId === "string" ? record.playerId : "";
  return parsePlayerState(playerId, record);
}

export async function pullSave(playerId: string): Promise<PlayerState | null> {
  try {
    const response = await fetch(`${GAMES_API_URL}/players/${playerId}`, { cache: "no-store" });
    if (!response.ok) return null;
    return readPlayer(response);
  } catch {
    return null;
  }
}

export async function pushSave(state: PlayerState, journal: Journal | null): Promise<PlayerState | null> {
  try {
    const response = await fetch(`${GAMES_API_URL}/players/${state.playerId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(journal ? { ...state, journal } : state),
      cache: "no-store",
    });
    if (!response.ok) return null;
    return readPlayer(response);
  } catch {
    return null;
  }
}
