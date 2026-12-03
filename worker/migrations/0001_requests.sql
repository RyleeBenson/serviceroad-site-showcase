-- Every estimate and call request from serviceroad.ca, saved before the notification goes out.
CREATE TABLE IF NOT EXISTS requests (
  ref          TEXT PRIMARY KEY,
  created_at   INTEGER NOT NULL,
  kind         TEXT NOT NULL CHECK (kind IN ('estimate','call')),
  name         TEXT NOT NULL,
  company      TEXT,
  email        TEXT NOT NULL,
  phone        TEXT,
  prefer       TEXT,
  answers      TEXT,
  estimate     TEXT,
  pain         TEXT,
  start        TEXT,
  notes        TEXT,
  page         TEXT,
  referrer     TEXT,
  ip_hash      TEXT,
  country      TEXT,
  user_agent   TEXT,
  email_status TEXT NOT NULL DEFAULT 'pending',
  status       TEXT NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS requests_created ON requests (created_at DESC);
CREATE INDEX IF NOT EXISTS requests_ip ON requests (ip_hash, created_at);
