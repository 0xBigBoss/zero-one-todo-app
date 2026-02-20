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
