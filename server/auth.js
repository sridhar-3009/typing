const express = require('express')
const bcrypt  = require('bcryptjs')
const jwt     = require('jsonwebtoken')
const db      = require('./db')

const router = express.Router()
const SECRET = process.env.JWT_SECRET || 'typefast-dev-secret-change-in-prod'

function sign(userId) {
  return jwt.sign({ userId }, SECRET, { expiresIn: '90d' })
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' })
  try {
    const { userId } = jwt.verify(auth.slice(7), SECRET)
    req.userId = userId
    next()
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' })
  }
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body || {}
  if (!username?.trim() || !email?.trim() || !password)
    return res.status(400).json({ error: 'Username, email, and password are required' })
  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters' })
  if (!/^[a-zA-Z0-9_-]{2,20}$/.test(username.trim()))
    return res.status(400).json({ error: 'Username must be 2–20 characters (letters, numbers, _ -)' })

  try {
    const hash   = await bcrypt.hash(password, 10)
    const result = await db.execute({
      sql:  'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      args: [username.trim(), email.toLowerCase().trim(), hash],
    })
    const id   = Number(result.lastInsertRowid)
    const user = { id, username: username.trim(), email: email.toLowerCase().trim() }
    res.json({ token: sign(id), user })
  } catch (err) {
    if (err.message?.includes('UNIQUE')) {
      const field = err.message.includes('username') ? 'Username' : 'Email'
      return res.status(400).json({ error: `${field} is already taken` })
    }
    console.error('register error:', err)
    res.status(500).json({ error: 'Server error' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  const { rows } = await db.execute({ sql: 'SELECT * FROM users WHERE email = ?', args: [email.toLowerCase().trim()] })
  const user = rows[0]
  if (!user) return res.status(401).json({ error: 'Invalid email or password' })

  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) return res.status(401).json({ error: 'Invalid email or password' })

  const { password_hash, ...safe } = user
  res.json({ token: sign(Number(user.id)), user: { ...safe, id: Number(user.id) } })
})

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  const { rows } = await db.execute({
    sql:  'SELECT id, username, email, bio, streak_days, last_practice_date, total_words_typed, created_at FROM users WHERE id = ?',
    args: [req.userId],
  })
  const user = rows[0]
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json({ user: { ...user, id: Number(user.id) } })
})

// PATCH /api/auth/profile
router.patch('/profile', authMiddleware, async (req, res) => {
  const { bio } = req.body || {}
  await db.execute({ sql: 'UPDATE users SET bio = ? WHERE id = ?', args: [bio?.slice(0, 200) ?? '', req.userId] })
  res.json({ ok: true })
})

module.exports = { router, authMiddleware }
