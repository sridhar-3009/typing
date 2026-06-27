import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Target, Clock, Flame, BookOpen, Star } from 'lucide-react'
import { useAuth, API } from '../context/AuthContext.jsx'
import { useProgress } from '../hooks/useProgress.js'
import { ACHIEVEMENTS } from '../utils/achievements.js'
import { Link } from 'react-router-dom'

const CARD = { background: '#111', border: '1px solid #1e1e1e', borderRadius: 16 }

function StatChip({ icon: Icon, label, value }) {
  return (
    <div className="flex flex-col gap-1 p-4" style={CARD}>
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-sans" style={{ color: '#333' }}>
        <Icon size={11} /> {label}
      </div>
      <div className="font-mono text-2xl font-bold text-white">{value}</div>
    </div>
  )
}

const fmtTime = (s) => {
  if (!s) return '0s'
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
  return h > 0 ? `${h}h ${m}m` : m > 0 ? `${m}m ${sec}s` : `${sec}s`
}

export default function ProfilePage() {
  const { user, token, logout } = useAuth()
  const { sessions, unlockedLetters, getPersonalBest } = useProgress()
  const [serverUser, setServerUser] = useState(null)

  useEffect(() => {
    if (!token) return
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => { if (d.user) setServerUser(d.user) }).catch(() => {})
  }, [token])

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <Star size={32} style={{ color: '#222' }} />
        <p className="font-sans text-sm" style={{ color: '#444' }}>Sign in to see your profile and achievements</p>
        <p className="text-xs font-sans" style={{ color: '#333' }}>
          Your local progress is saved regardless. Signing in syncs it to the cloud.
        </p>
      </div>
    )
  }

  const pb         = getPersonalBest()
  const totalTime  = sessions.reduce((s, x) => s + (x.duration || 0), 0)
  const avgWpm     = sessions.length ? Math.round(sessions.reduce((s, x) => s + x.wpm, 0) / sessions.length) : 0
  const totalWords = Math.round(sessions.reduce((s, x) => s + (x.wpm * x.duration) / 60, 0))

  const unlockedAchIds = new Set(sessions.flatMap((s) => s.achievements || []))

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center font-mono text-2xl font-bold"
          style={{ background: '#1a1a1a', border: '1px solid #252525', color: '#fff' }}>
          {user.username?.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold font-sans text-white">{user.username}</h1>
          <p className="text-xs font-sans mt-0.5" style={{ color: '#333' }}>{user.email}</p>
          {serverUser?.created_at && (
            <p className="text-[10px] font-sans mt-1" style={{ color: '#282828' }}>
              Member since {new Date(serverUser.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
            </p>
          )}
        </div>
        <button onClick={logout}
          className="px-3 py-1.5 rounded-xl text-xs font-sans transition-all"
          style={{ background: '#1a1a1a', border: '1px solid #222', color: '#555' }}>
          Sign out
        </button>
      </div>

      {/* Streak */}
      {(serverUser?.streak_days > 0 || true) && (
        <div className="rounded-2xl px-5 py-4 flex items-center gap-3" style={CARD}>
          <Flame size={24} style={{ color: (serverUser?.streak_days || 0) >= 3 ? '#f97316' : '#333' }} />
          <div>
            <div className="font-mono text-2xl font-bold text-white">
              {serverUser?.streak_days ?? 0} day{(serverUser?.streak_days ?? 0) !== 1 ? 's' : ''}
            </div>
            <div className="text-[10px] font-sans uppercase tracking-widest" style={{ color: '#333' }}>
              Current streak
            </div>
          </div>
          <div className="ml-auto text-right">
            <div className="font-mono text-sm font-bold text-white">{unlockedLetters.length}/27</div>
            <div className="text-[10px] font-sans uppercase tracking-widest" style={{ color: '#333' }}>Letters</div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatChip icon={Trophy}   label="Best WPM"     value={pb || '—'} />
        <StatChip icon={Target}   label="Avg WPM"      value={avgWpm || '—'} />
        <StatChip icon={Clock}    label="Total Time"   value={fmtTime(totalTime)} />
        <StatChip icon={BookOpen} label="Words Typed"  value={totalWords > 999 ? `${(totalWords / 1000).toFixed(1)}k` : totalWords || '—'} />
      </div>

      {/* Achievements */}
      <div className="rounded-2xl p-5" style={CARD}>
        <h2 className="text-[10px] uppercase tracking-widest font-sans mb-4" style={{ color: '#333' }}>
          Achievements ({unlockedAchIds.size}/{ACHIEVEMENTS.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = unlockedAchIds.has(a.id)
            return (
              <motion.div key={a.id}
                className="flex items-center gap-2.5 rounded-xl p-3"
                style={{
                  background: unlocked ? '#1a1a1a' : '#0e0e0e',
                  border: `1px solid ${unlocked ? '#2a2a2a' : '#141414'}`,
                  opacity: unlocked ? 1 : 0.4,
                }}>
                <span style={{ fontSize: 20 }}>{a.icon}</span>
                <div>
                  <div className="text-xs font-sans font-semibold" style={{ color: unlocked ? '#e8e8e8' : '#333' }}>
                    {a.label}
                  </div>
                  <div className="text-[10px] font-sans leading-tight mt-0.5" style={{ color: '#333' }}>
                    {a.desc}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* CTA if few sessions */}
      {sessions.length === 0 && (
        <div className="text-center py-6">
          <Link to="/lesson"
            className="px-6 py-2.5 rounded-xl text-sm font-semibold font-sans"
            style={{ background: '#fff', color: '#000' }}>
            Start your first lesson →
          </Link>
        </div>
      )}
    </div>
  )
}
