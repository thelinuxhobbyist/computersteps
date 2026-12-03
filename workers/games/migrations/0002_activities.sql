CREATE TABLE activity_progress (
  player_id TEXT NOT NULL,
  game_id TEXT NOT NULL,
  stage INTEGER NOT NULL,
  rounds INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (player_id, game_id),
  FOREIGN KEY (player_id) REFERENCES players(player_id)
);
