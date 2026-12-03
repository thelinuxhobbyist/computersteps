CREATE TABLE players (
  player_id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  sound_on INTEGER NOT NULL DEFAULT 1,
  text_scale TEXT NOT NULL DEFAULT 'large',
  contrast TEXT NOT NULL DEFAULT 'standard',
  race_pace TEXT NOT NULL DEFAULT 'steady'
);

CREATE TABLE quest_levels (
  player_id TEXT NOT NULL,
  level_id TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  score INTEGER NOT NULL DEFAULT 0,
  misses INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (player_id, level_id)
);

CREATE TABLE race_progress (
  player_id TEXT PRIMARY KEY,
  tier INTEGER NOT NULL DEFAULT 1,
  races_at_tier INTEGER NOT NULL DEFAULT 0,
  races_total INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE INDEX players_by_last_seen ON players (last_seen_at);
