const express = require('express')
const db      = require('./db')
const { authMiddleware } = require('./auth')

const router = express.Router()

// POST /api/sessions — save a completed session
router.post('/', authMiddleware, (req, res) => {
  const { id, wpm, accuracy, duration, errors, mode, keyStats } = req.body || {}
  if (!id || wpm == null || accuracy == null) return res.status(400).json({ error: 'Missing required fields' })

  db.prepare(
    'INSERT OR REPLACE INTO sessions (id, user_id, wpm, accuracy, duration, errors, mode, key_stats) VALUES (?,?,?,?,?,?,?,?)'
  ).run(id, req.userId, wpm, accuracy, duration || 0, errors || 0, mode || 'letters', JSON.stringify(keyStats || {}))

  // Update streak and word count
  const today = new Date().toISOString().slice(0, 10)
  const user = db.prepare('SELECT streak_days, last_practice_date, total_words_typed FROM users WHERE id = ?').get(req.userId)
  const wordsThisSession = Math.round((wpm * duration) / 60) || 0
  let newStreak = user.streak_days || 0
  if (user.last_practice_date !== today) {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
    const yStr = yesterday.toISOString().slice(0, 10)
    newStreak = user.last_practice_date === yStr ? newStreak + 1 : 1
    db.prepare('UPDATE users SET streak_days=?, last_practice_date=?, total_words_typed=? WHERE id=?')
      .run(newStreak, today, (user.total_words_typed || 0) + wordsThisSession, req.userId)
  } else {
    db.prepare('UPDATE users SET total_words_typed=? WHERE id=?')
      .run((user.total_words_typed || 0) + wordsThisSession, req.userId)
  }

  res.json({ ok: true, streak: newStreak })
})

// GET /api/sessions — get user's sessions (last 200)
router.get('/', authMiddleware, (req, res) => {
  const rows = db.prepare(
    'SELECT id, wpm, accuracy, duration, errors, mode, key_stats, created_at FROM sessions WHERE user_id=? ORDER BY created_at DESC LIMIT 200'
  ).all(req.userId)
  const sessions = rows.map((r) => ({ ...r, keyStats: JSON.parse(r.key_stats || '{}') }))
  res.json({ sessions })
})

// GET /api/leaderboard — global top WPM (one per user, their best)
router.get('/leaderboard', (req, res) => {
  const rows = db.prepare(`
    SELECT u.username, u.created_at, MAX(s.wpm) as best_wpm, AVG(s.accuracy) as avg_accuracy, COUNT(*) as session_count
    FROM sessions s JOIN users u ON s.user_id = u.id
    GROUP BY s.user_id
    ORDER BY best_wpm DESC
    LIMIT 50
  `).all()
  res.json({ leaderboard: rows.map((r, i) => ({ rank: i + 1, ...r, avg_accuracy: Math.round(r.avg_accuracy) })) })
})

module.exports = router
