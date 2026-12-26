CREATE TABLE IF NOT EXISTS journal_meta (
  owner_sub TEXT NOT NULL,
  stage TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (owner_sub, stage, key)
);

CREATE TABLE IF NOT EXISTS entries (
  id TEXT NOT NULL,
  owner_sub TEXT NOT NULL,
  stage TEXT NOT NULL,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  built TEXT NOT NULL,
  tools TEXT NOT NULL,
  tags TEXT NOT NULL,
  note TEXT NOT NULL,
  project TEXT NOT NULL,
  status TEXT NOT NULL,
  sample INTEGER NOT NULL,
  i18n TEXT,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (owner_sub, stage, id)
);

CREATE INDEX IF NOT EXISTS entries_owner_stage_idx ON entries (owner_sub, stage);
