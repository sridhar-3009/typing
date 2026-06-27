const { createClient } = require('@libsql/client')
const path = require('path')

// Local dev → SQLite file. Production → Turso cloud URL via env var.
const db = createClient({
  url:       process.env.TURSO_URL       || `file:${path.join(__dirname, 'typefast.db')}`,
  authToken: process.env.TURSO_TOKEN     || undefined,
})

async function init() {
  const ddl = [
    `CREATE TABLE IF NOT EXISTS users (
       id                INTEGER PRIMARY KEY AUTOINCREMENT,
       username          TEXT    UNIQUE NOT NULL,
       email             TEXT    UNIQUE NOT NULL,
       password_hash     TEXT    NOT NULL,
       bio               TEXT    DEFAULT '',
       streak_days       INTEGER DEFAULT 0,
       last_practice_date TEXT,
       total_words_typed INTEGER DEFAULT 0,
       created_at        TEXT    DEFAULT (datetime('now'))
     )`,
    `CREATE TABLE IF NOT EXISTS sessions (
       id         TEXT    PRIMARY KEY,
       user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
       wpm        INTEGER NOT NULL,
       accuracy   INTEGER NOT NULL,
       duration   INTEGER NOT NULL,
       errors     INTEGER DEFAULT 0,
       mode       TEXT    DEFAULT 'letters',
       key_stats  TEXT    DEFAULT '{}',
       created_at TEXT    DEFAULT (datetime('now'))
     )`,
    `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
    `CREATE INDEX IF NOT EXISTS idx_sessions_wpm  ON sessions(wpm DESC)`,
    `CREATE TABLE IF NOT EXISTS achievements (
       id             INTEGER PRIMARY KEY AUTOINCREMENT,
       user_id        INTEGER REFERENCES users(id) ON DELETE CASCADE,
       achievement_id TEXT    NOT NULL,
       unlocked_at    TEXT    DEFAULT (datetime('now')),
       UNIQUE(user_id, achievement_id)
     )`,
  ]
  for (const sql of ddl) await db.execute(sql)
}

init().catch((err) => console.error('DB init error:', err))

module.exports = db
