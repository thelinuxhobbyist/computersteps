-- Learning sessions belong to the existing Computer Steps account.
-- Closing an inactive account removes them. Task wording lives in source and is
-- copied into learning_task_templates so each activity is a stored record.

CREATE TABLE shop_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username_key TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  reference TEXT NOT NULL,
  paid_at TEXT NOT NULL,
  amount_pence INTEGER NOT NULL,
  items_json TEXT NOT NULL
);

CREATE INDEX shop_orders_by_account ON shop_orders (username_key, paid_at);

CREATE TABLE learning_task_templates (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  scenario TEXT NOT NULL,
  introduction TEXT NOT NULL,
  instructions_json TEXT NOT NULL,
  objectives_json TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  estimated_minutes INTEGER NOT NULL,
  completion_json TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE learning_task_dependencies (
  task_id TEXT NOT NULL,
  depends_on TEXT NOT NULL,
  PRIMARY KEY (task_id, depends_on)
);

CREATE TABLE learning_sessions (
  id TEXT PRIMARY KEY,
  username_key TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT NOT NULL,
  entry_path TEXT,
  entry_name TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX learning_sessions_by_account ON learning_sessions (username_key, created_at);

-- One unfinished session per account. A second create reuses the first.
CREATE UNIQUE INDEX learning_one_active_session ON learning_sessions (username_key) WHERE status = 'active';

CREATE TABLE learning_session_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL REFERENCES learning_sessions(id) ON DELETE CASCADE,
  task_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  guidance_level INTEGER NOT NULL,
  status TEXT NOT NULL,
  repeated INTEGER NOT NULL DEFAULT 0,
  started_at TEXT,
  completed_at TEXT,
  UNIQUE (session_id, position)
);

CREATE INDEX learning_session_tasks_by_session ON learning_session_tasks (session_id, position);

CREATE TABLE learning_task_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username_key TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  session_task_id INTEGER,
  task_id TEXT NOT NULL,
  event TEXT NOT NULL,
  detail TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX learning_attempts_by_account ON learning_task_attempts (username_key, created_at);

CREATE TABLE learning_signals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username_key TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  detail TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX learning_signals_by_account ON learning_signals (username_key, created_at);
