CREATE TABLE IF NOT EXISTS todo (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at BIGINT NOT NULL DEFAULT (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT
);

INSERT INTO todo (id, title, completed) VALUES
  ('seed-1', 'Buy groceries', false),
  ('seed-2', 'Walk the dog', false),
  ('seed-3', 'Read a book', true)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS beat_cell (
  id TEXT PRIMARY KEY,
  row_idx INT NOT NULL,
  col_idx INT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT false
);

INSERT INTO beat_cell (id, row_idx, col_idx, active)
SELECT
  row_idx || '-' || col_idx,
  row_idx,
  col_idx,
  false
FROM generate_series(0, 7) AS row_idx,
     generate_series(0, 15) AS col_idx
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS presence (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  current_page TEXT NOT NULL DEFAULT '/',
  last_seen BIGINT NOT NULL DEFAULT (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT
);

CREATE TABLE IF NOT EXISTS activity (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  action TEXT NOT NULL,
  created_at BIGINT NOT NULL DEFAULT (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT
);

CREATE TABLE IF NOT EXISTS beat_state (
  id TEXT PRIMARY KEY,
  bpm INT NOT NULL DEFAULT 120,
  is_playing BOOLEAN NOT NULL DEFAULT false,
  started_at BIGINT NOT NULL DEFAULT 0,
  start_step INT NOT NULL DEFAULT 0
);

INSERT INTO beat_state (id, bpm, is_playing, started_at, start_step)
VALUES ('global', 120, false, 0, 0)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS pixel (
  id TEXT PRIMARY KEY,
  row_idx INT NOT NULL,
  col_idx INT NOT NULL,
  color TEXT NOT NULL DEFAULT '#1a1a2e'
);

INSERT INTO pixel (id, row_idx, col_idx, color)
SELECT
  row_idx || '-' || col_idx,
  row_idx,
  col_idx,
  '#1a1a2e'
FROM generate_series(0, 31) AS row_idx,
     generate_series(0, 31) AS col_idx
ON CONFLICT (id) DO NOTHING;
