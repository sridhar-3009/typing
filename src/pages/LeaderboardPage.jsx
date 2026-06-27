import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, RefreshCw } from 'lucide-react'
import { API } from '../context/AuthContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const CARD = { background: '#111', border: '1px solid #1e1e1e' }

const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' }

export default function LeaderboardPage() {
  const { user } = useAuth()
  const [rows,    setRows]    = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  function load() {
    setLoading(true); setError('')
    fetch(`${API}/api/sessions/leaderboard`)
      .then((r) => r.json())
      .then((d) => { setRows(d.leaderboard || []) })
      .catch(() => setError('Could not load leaderboard. Is the server running?'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-sans text-white">Leaderboard</h1>
          <p className="text-xs font-sans mt-0.5" style={{ color: '#333' }}>Top WPM across all players</p>
        </div>
        <button onClick={load} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-sans"
          style={{ background: '#1a1a1a', border: '1px solid #222', color: '#555' }}>
          <RefreshCw size={11} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="rounded-2xl overflow-hidden" style={CARD}>
        {/* Header */}
        <div className="grid grid-cols-12 px-4 py-2 text-[10px] uppercase tracking-widest font-sans"
          style={{ color: '#2a2a2a', borderBottom: '1px solid #1a1a1a' }}>
          <span className="col-span-1">#</span>
          <span className="col-span-4">Player</span>
          <span className="col-span-2 text-right">Best WPM</span>
          <span className="col-span-2 text-right">Avg Acc</span>
          <span className="col-span-3 text-right">Sessions</span>
        </div>

        {loading && (
          <div className="py-16 text-center text-sm font-sans" style={{ color: '#333' }}>Loading…</div>
        )}
        {error && (
          <div className="py-16 text-center text-sm font-sans" style={{ color: '#444' }}>{error}</div>
        )}
        {!loading && !error && rows.length === 0 && (
          <div className="py-16 text-center space-y-2">
            <Trophy size={28} className="mx-auto" style={{ color: '#1e1e1e' }} />
            <p className="text-sm font-sans" style={{ color: '#333' }}>
              No scores yet — complete a lesson while signed in to appear here!
            </p>
          </div>
        )}

        {rows.map((row, i) => {
          const isMe = user?.username === row.username
          return (
            <motion.div
              key={row.username}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="grid grid-cols-12 px-4 py-3 items-center"
              style={{
                borderBottom: '1px solid #141414',
                background: isMe ? 'rgba(255,255,255,0.03)' : 'transparent',
              }}>
              <span className="col-span-1 text-sm font-mono font-bold"
                style={{ color: row.rank <= 3 ? '#fff' : '#2a2a2a' }}>
                {MEDALS[row.rank] ?? row.rank}
              </span>
              <span className="col-span-4 text-sm font-sans" style={{ color: isMe ? '#fff' : '#888' }}>
                {row.username}{isMe && <span className="ml-1 text-[10px]" style={{ color: '#333' }}>(you)</span>}
              </span>
              <span className="col-span-2 text-right font-mono font-bold text-white">{row.best_wpm}</span>
              <span className="col-span-2 text-right font-mono text-sm"
                style={{ color: row.avg_accuracy >= 95 ? '#fff' : '#555' }}>{row.avg_accuracy}%</span>
              <span className="col-span-3 text-right text-xs font-sans" style={{ color: '#2a2a2a' }}>
                {row.session_count} session{row.session_count !== 1 ? 's' : ''}
              </span>
            </motion.div>
          )
        })}
      </div>

      {!user && (
        <p className="text-center text-xs font-sans" style={{ color: '#333' }}>
          Sign in to save your scores and appear on the leaderboard.
        </p>
      )}
    </div>
  )
}
