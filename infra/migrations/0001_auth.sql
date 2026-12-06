-- GitHub sign-in accounts and their sessions.

-- github_id is GitHub's numeric account id, which survives renames; login is
-- refreshed from GitHub on every sign-in.
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  github_id INTEGER NOT NULL UNIQUE,
  login TEXT NOT NULL,
  name TEXT,
  avatar_url TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

-- id is the hex SHA-256 of the cookie token; the token itself is never stored.
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE INDEX sessions_user_id ON sessions (user_id);
