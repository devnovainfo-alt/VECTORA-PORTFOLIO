-- Schema for Vectora Digital editable content (Neon Postgres).
-- The application also runs this statement automatically on first request,
-- so you can run it manually or simply configure DATABASE_URL.

CREATE TABLE IF NOT EXISTS site_content (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
