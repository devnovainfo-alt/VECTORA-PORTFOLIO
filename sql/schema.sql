-- Schema for Vectora Digital editable content (Neon Postgres).
-- The application also runs this statement automatically on first request,
-- so you can run it manually or simply configure DATABASE_URL.

CREATE TABLE IF NOT EXISTS site_content (
  id TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Uploaded images/videos are stored separately so content JSON stays small
-- and the admin can keep adding portfolio items, slides, and reels.
CREATE TABLE IF NOT EXISTS site_media (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  data_base64 TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
