const express = require('express')
const db      = require('./db')
const { authMiddleware } = require('./auth')

const router = express.Router()

// POST /api/sessions — save a completed session
router.post('/', authMiddleware, async (req, res) => {
  const { id, wpm, accuracy, duration, errors, mode, keyStats } = req.body || {}
  if (!id || wpm == null || accuracy == null) return res.status(400).json({ error: 'Missing required fields' })

  await db.execute({
    sql:  'INSERT OR REPLACE INTO sessions (id, user_id, wpm, accuracy, duration, errors, mode, key_stats) VALUES (?,?,?,?,?,?,?,?)',
    args: [id, req.userId, wpm, accuracy, duration || 0, errors || 0, mode || 'letters', JSON.stringify(keyStats || {})],
  })

  // Update streak + word count
  const today     = new Date().toISOString().slice(0, 10)
  const { rows }  = await db.execute({ sql: 'SELECT streak_days, last_practice_date, total_words_typed FROM users WHERE id = ?', args: [req.userId] })
  const user      = rows[0]
  if (!user) return res.json({ ok: true, streak: 0 })

  const wordsThisSession = Math.round(((wpm * duration) / 60) || 0)
  let newStreak = Number(user.streak_days) || 0

  if (user.last_practice_date !== today) {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
    newStreak = user.last_practice_date === yesterday.toISOString().slice(0, 10) ? newStreak + 1 : 1
    await db.execute({
      sql:  'UPDATE users SET streak_days=?, last_practice_date=?, total_words_typed=? WHERE id=?',
      args: [newStreak, today, (Number(user.total_words_typed) || 0) + wordsThisSession, req.userId],
    })
  } else {
    await db.execute({
      sql:  'UPDATE users SET total_words_typed=? WHERE id=?',
      args: [(Number(user.total_words_typed) || 0) + wordsThisSession, req.userId],
    })
  }

  res.json({ ok: true, streak: newStreak })
})

// GET /api/sessions — user's last 200 sessions
router.get('/', authMiddleware, async (req, res) => {
  const { rows } = await db.execute({
    sql:  'SELECT id, wpm, accuracy, duration, errors, mode, key_stats, created_at FROM sessions WHERE user_id=? ORDER BY created_at DESC LIMIT 200',
    args: [req.userId],
  })
  const sessions = rows.map((r) => ({ ...r, keyStats: JSON.parse(r.key_stats || '{}') }))
  res.json({ sessions })
})

// GET /api/sessions/leaderboard — global top 50
router.get('/leaderboard', async (req, res) => {
  const { rows } = await db.execute(`
    SELECT u.username, u.created_at, MAX(s.wpm) as best_wpm, AVG(s.accuracy) as avg_accuracy, COUNT(*) as session_count
    FROM sessions s JOIN users u ON s.user_id = u.id
    GROUP BY s.user_id
    ORDER BY best_wpm DESC
    LIMIT 50
  `)
  const leaderboard = rows.map((r, i) => ({
    rank: i + 1,
    username:      r.username,
    best_wpm:      Number(r.best_wpm),
    avg_accuracy:  Math.round(Number(r.avg_accuracy)),
    session_count: Number(r.session_count),
  }))
  res.json({ leaderboard })
})

module.exports = router
