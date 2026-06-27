import { motion } from 'framer-motion'
import { Trophy, Target, Clock, TrendingUp, Hash } from 'lucide-react'
import ProgressChart from '../components/ProgressChart.jsx'
import HeatMap from '../components/HeatMap.jsx'
import LetterProgress from '../components/LetterProgress.jsx'
import { useProgress } from '../hooks/useProgress.js'

const CARD = { background: '#111', border: '1px solid #1e1e1e' }

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-5 flex flex-col gap-2" style={CARD}>
      <div className="flex items-center gap-2 text-[10px] font-sans uppercase tracking-widest" style={{ color: '#333' }}>
        <Icon size={12} /> {label}
      </div>
      <div className="font-mono text-3xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs font-sans" style={{ color: '#333' }}>{sub}</div>}
    </motion.div>
  )
}

function Section({ title, subtitle, children }) {
  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <h2 className="text-[10px] font-sans uppercase tracking-widest mb-1" style={{ color: '#333' }}>{title}</h2>
      {subtitle && <p className="text-xs font-sans mb-4" style={{ color: '#2a2a2a' }}>{subtitle}</p>}
      {!subtitle && <div className="mb-4" />}
      {children}
    </div>
  )
}

const fmtTime = (s) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
  return h > 0 ? `${h}h ${m}m` : m > 0 ? `${m}m ${sec}s` : `${sec}s`
}

export default function StatsPage() {
  const { sessions, unlockedLetters, getPersonalBest } = useProgress()
  const pb          = getPersonalBest()
  const totalTime   = sessions.reduce((s, x) => s + (x.duration || 0), 0)
  const avgWpm      = sessions.length ? Math.round(sessions.reduce((s, x) => s + x.wpm,      0) / sessions.length) : 0
  const avgAccuracy = sessions.length ? Math.round(sessions.reduce((s, x) => s + x.accuracy, 0) / sessions.length) : 0

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">
      <div>
        <h1 className="text-xl font-bold font-sans text-white">Statistics</h1>
        <p className="text-xs font-sans mt-0.5" style={{ color: '#333' }}>{sessions.length} sessions recorded</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={Trophy}     label="Best WPM"     value={pb || '—'}                     sub="Personal best" />
        <StatCard icon={TrendingUp} label="Avg WPM"      value={avgWpm || '—'}                 sub="All sessions"  />
        <StatCard icon={Target}     label="Avg Accuracy" value={avgWpm ? `${avgAccuracy}%` : '—'} sub="All sessions" />
        <StatCard icon={Clock}      label="Total Time"   value={totalTime ? fmtTime(totalTime) : '—'} sub="Time typing" />
      </div>

      <div className="rounded-2xl p-5" style={CARD}>
        <h2 className="text-[10px] font-sans uppercase tracking-widest mb-4" style={{ color: '#333' }}>Letter Progress</h2>
        <LetterProgress unlockedLetters={unlockedLetters} />
      </div>

      <Section title="WPM & Accuracy Over Time"><ProgressChart /></Section>

      <Section title="Key Accuracy Heatmap" subtitle="Hover a key for breakdown. Colors reflect all-time accuracy.">
        <HeatMap sessions={sessions} />
      </Section>

      {sessions.slice(0, 12).length > 0 && (
        <Section title="Recent Sessions">
          <div>
            {sessions.slice(0, 12).map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2.5"
                style={{ borderBottom: '1px solid #1a1a1a' }}>
                <span className="text-[11px] font-sans" style={{ color: '#333' }}>
                  {new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
                <div className="flex items-center gap-5">
                  <span className="font-mono font-bold text-white">{s.wpm} WPM</span>
                  <span className="font-mono text-sm" style={{ color: s.accuracy >= 95 ? '#fff' : s.accuracy >= 85 ? '#888' : '#ff4444' }}>
                    {s.accuracy}%
                  </span>
                  <span className="font-mono text-xs" style={{ color: '#333' }}>{fmtTime(s.duration)}</span>
                  <span className="text-xs" style={{ color: '#2a2a2a' }}>{s.errors} err</span>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {!sessions.length && (
        <div className="text-center py-20 font-sans" style={{ color: '#282828' }}>
          <Hash size={32} className="mx-auto mb-3 opacity-25" />
          <p>No sessions yet — complete a lesson to see stats here.</p>
        </div>
      )}
    </div>
  )
}
