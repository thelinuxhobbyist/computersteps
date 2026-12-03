-- Daily Life sessions, unified activity events, Westford Leisure bookings,
-- and Westford Council parking permits. Everything attaches to the existing
-- ComputerSteps account (accounts.username_key) so deleting an inactive account
-- cleans up every related record automatically.

CREATE TABLE activity_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username_key TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  source_site TEXT NOT NULL,
  status TEXT NOT NULL,
  entity_ref TEXT,
  metadata_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX activity_events_by_account ON activity_events (username_key, created_at);
CREATE INDEX activity_events_by_type ON activity_events (username_key, event_type, created_at);

CREATE TABLE leisure_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username_key TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  reference TEXT NOT NULL UNIQUE,
  activity_id TEXT NOT NULL,
  activity_name TEXT NOT NULL,
  category TEXT NOT NULL,
  day_label TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  price_pence INTEGER NOT NULL,
  status TEXT NOT NULL,
  payment_reference TEXT,
  created_at TEXT NOT NULL,
  cancelled_at TEXT
);

CREATE INDEX leisure_bookings_by_account ON leisure_bookings (username_key, created_at);

CREATE TABLE council_parking_permits (
  username_key TEXT PRIMARY KEY REFERENCES accounts(username_key) ON DELETE CASCADE,
  permit_number TEXT NOT NULL UNIQUE,
  zone TEXT NOT NULL,
  status TEXT NOT NULL,
  expires_on TEXT NOT NULL,
  renewal_fee_pence INTEGER NOT NULL,
  visitor_vouchers INTEGER NOT NULL,
  last_renewed_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE daily_life_sessions (
  id TEXT PRIMARY KEY,
  username_key TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  situation_id TEXT NOT NULL,
  headline TEXT NOT NULL,
  intro TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE INDEX daily_life_sessions_by_account ON daily_life_sessions (username_key, created_at);

CREATE TABLE daily_life_session_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL REFERENCES daily_life_sessions(id) ON DELETE CASCADE,
  task_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  site_id TEXT NOT NULL,
  href TEXT NOT NULL,
  depends_on_task_id TEXT,
  rule_json TEXT NOT NULL,
  status TEXT NOT NULL,
  status_note TEXT,
  completed_event_id INTEGER,
  completed_at TEXT,
  UNIQUE (session_id, position)
);

CREATE INDEX daily_life_tasks_by_session ON daily_life_session_tasks (session_id, position);
