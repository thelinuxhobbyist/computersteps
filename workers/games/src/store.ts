import { clampActivities } from "./shared/activities";
import type { Journal, PlayerState } from "./shared/player";
import { isSoundName, renderWav, SOUND_RECIPES, type SoundName } from "./shared/sounds";

type BoundStatement = {
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
};

export type GamesDb = {
  prepare(query: string): {
    bind(...values: unknown[]): BoundStatement;
  };
};

type StoredObject = {
  body: ReadableStream;
};

export type GamesBucket = {
  get(key: string): Promise<StoredObject | null>;
  put(key: string, value: ArrayBuffer | ArrayBufferView | string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
};

type PlayerRow = {
  player_id: string;
  sound_on: number;
  text_scale: PlayerState["textScale"];
  contrast: PlayerState["contrast"];
  race_pace: PlayerState["racePace"];
};

type QuestRow = {
  level_id: string;
  completed: number;
  score: number;
  misses: number;
};

type RaceRow = {
  tier: number;
  races_at_tier: number;
  races_total: number;
};

type ActivityRow = {
  game_id: string;
  stage: number;
  rounds: number;
};

export async function readPlayer(db: GamesDb, playerId: string): Promise<PlayerState | null> {
  const player = await db
    .prepare(
      "SELECT player_id, sound_on, text_scale, contrast, race_pace FROM players WHERE player_id = ?",
    )
    .bind(playerId)
    .first<PlayerRow>();
  if (!player) return null;

  const quest = await db
    .prepare("SELECT level_id, completed, score, misses FROM quest_levels WHERE player_id = ?")
    .bind(playerId)
    .all<QuestRow>();
  const race = await db
    .prepare("SELECT tier, races_at_tier, races_total FROM race_progress WHERE player_id = ?")
    .bind(playerId)
    .first<RaceRow>();
  const activities = await db
    .prepare("SELECT game_id, stage, rounds FROM activity_progress WHERE player_id = ?")
    .bind(playerId)
    .all<ActivityRow>();

  return {
    playerId,
    soundOn: player.sound_on === 1,
    textScale: player.text_scale,
    contrast: player.contrast,
    racePace: player.race_pace,
    quest: quest.results.map((row) => ({
      levelId: row.level_id,
      completed: row.completed === 1,
      score: row.score,
      misses: row.misses,
    })),
    race: race
      ? { tier: race.tier, racesAtTier: race.races_at_tier, racesTotal: race.races_total }
      : { tier: 1, racesAtTier: 0, racesTotal: 0 },
    activities: activities.results.flatMap((row) => {
      return clampActivities([{ gameId: row.game_id, stage: row.stage, rounds: row.rounds }]) ?? [];
    }),
  };
}

export async function writePlayer(db: GamesDb, state: PlayerState, now: string): Promise<void> {
  await db
    .prepare(
      `INSERT INTO players (player_id, created_at, last_seen_at, sound_on, text_scale, contrast, race_pace)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(player_id) DO UPDATE SET
         last_seen_at = excluded.last_seen_at,
         sound_on = excluded.sound_on,
         text_scale = excluded.text_scale,
         contrast = excluded.contrast,
         race_pace = excluded.race_pace`,
    )
    .bind(state.playerId, now, now, state.soundOn ? 1 : 0, state.textScale, state.contrast, state.racePace)
    .run();

  for (const level of state.quest) {
    await db
      .prepare(
        `INSERT INTO quest_levels (player_id, level_id, completed, score, misses, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(player_id, level_id) DO UPDATE SET
           completed = MAX(quest_levels.completed, excluded.completed),
           score = MAX(quest_levels.score, excluded.score),
           misses = excluded.misses,
           updated_at = excluded.updated_at`,
      )
      .bind(state.playerId, level.levelId, level.completed ? 1 : 0, level.score, level.misses, now)
      .run();
  }

  await db
    .prepare(
      `INSERT INTO race_progress (player_id, tier, races_at_tier, races_total, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(player_id) DO UPDATE SET
         tier = excluded.tier,
         races_at_tier = excluded.races_at_tier,
         races_total = excluded.races_total,
         updated_at = excluded.updated_at`,
    )
    .bind(state.playerId, state.race.tier, state.race.racesAtTier, state.race.racesTotal, now)
    .run();

  for (const activity of state.activities) {
    await db
      .prepare(
        `INSERT INTO activity_progress (player_id, game_id, stage, rounds, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(player_id, game_id) DO UPDATE SET
           stage = MAX(activity_progress.stage, excluded.stage),
           rounds = MAX(activity_progress.rounds, excluded.rounds),
           updated_at = excluded.updated_at`,
      )
      .bind(state.playerId, activity.gameId, activity.stage, activity.rounds, now)
      .run();
  }
}

export async function writeJournal(bucket: GamesBucket, playerId: string, journal: Journal, now: string): Promise<void> {
  const key = `journals/${playerId}/${now}-${journal.kind}.json`;
  await bucket.put(key, JSON.stringify({ playerId, recordedAt: now, ...journal }), {
    httpMetadata: { contentType: "application/json" },
  });
}

export async function storedSound(bucket: GamesBucket, name: string): Promise<StoredObject | null> {
  if (!isSoundName(name)) return null;
  const key = `sounds/${name}.wav`;
  const existing = await bucket.get(key);
  if (existing) return existing;
  await bucket.put(key, renderWav(SOUND_RECIPES[name as SoundName]), {
    httpMetadata: { contentType: "audio/wav" },
  });
  return bucket.get(key);
}
