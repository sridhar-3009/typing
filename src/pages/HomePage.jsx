import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, AlignLeft, Quote, Home, Hash, Zap, TrendingUp, Users } from 'lucide-react'
import { useProgress } from '../hooks/useProgress.js'

const FEATURES = [
  { icon: BookOpen,   title: 'Progressive Letters',  desc: 'Start with F and J, unlock all 26 letters as your accuracy hits 92% — builds real muscle memory.' },
  { icon: AlignLeft,  title: 'Common Words Mode',    desc: 'Practice with the 300 most common English words for real-world typing fluency.' },
  { icon: Quote,      title: 'Quotes Mode',          desc: '20+ curated famous quotes and phrases to keep practice engaging.' },
  { icon: Home,       title: 'Home Row Focus',       desc: 'Intensive asdf jkl; training to cement the foundation of touch typing.' },
  { icon: Hash,       title: 'Number Row',           desc: 'Digit sequence drills for the number row — often neglected but essential.' },
  { icon: Zap,        title: 'Speed Bursts',         desc: '8-word micro-lessons for rapid WPM improvement through sheer repetition.' },
  { icon: TrendingUp, title: 'Per-Key Analytics',    desc: 'Heatmap of every key you\'ve typed, with accuracy and average reaction time.' },
  { icon: Users,      title: 'Live Race Mode',       desc: 'Real-time multiplayer races against up to 5 players via WebSockets.' },
]

function Card({ icon: Icon, title, desc, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="rounded-2xl p-5 flex flex-col gap-2.5"
      style={{ background: '#111', border: '1px solid #1e1e1e' }}
    >
      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#1a1a1a' }}>
        <Icon size={16} style={{ color: '#666' }} />
      </div>
      <h3 className="font-semibold text-sm font-sans" style={{ color: '#e8e8e8' }}>{title}</h3>
      <p className="text-xs font-sans leading-relaxed" style={{ color: '#444' }}>{desc}</p>
    </motion.div>
  )
}

export default function HomePage() {
  const { sessions, unlockedLetters, getPersonalBest } = useProgress()
  const pb = getPersonalBest()

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center">
        <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <p className="text-[11px] font-sans uppercase tracking-[0.25em] mb-6" style={{ color: '#444' }}>
            Progressive typing trainer
          </p>
          <h1 className="font-mono font-bold tracking-tight mb-4"
            style={{ fontSize: 'clamp(3rem, 10vw, 6.5rem)', color: '#fff', lineHeight: 1.05 }}>
            type<span style={{ color: '#333' }}>fast</span>
          </h1>
          <p className="text-base font-sans max-w-lg mx-auto mb-8" style={{ color: '#555', lineHeight: 1.7 }}>
            Start with two keys. Unlock all 26 as your accuracy improves.
            Six exercise modes. Animated keyboard with finger guides.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link to="/lesson"
              className="px-7 py-3 rounded-xl font-sans font-semibold text-sm transition-all hover:opacity-90"
              style={{ background: '#fff', color: '#000' }}>
              Start Typing
            </Link>
            <Link to="/stats"
              className="px-7 py-3 rounded-xl font-sans text-sm transition-all"
              style={{ background: '#111', border: '1px solid #222', color: '#888' }}>
              View Stats
            </Link>
          </div>
        </motion.div>

        {/* Quick stats */}
        {sessions.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            className="mt-12 flex gap-10 flex-wrap justify-center"
          >
            {[
              { label: 'Personal Best', value: `${pb} WPM`                },
              { label: 'Sessions',      value: sessions.length             },
              { label: 'Letters',       value: `${unlockedLetters.length}/27` },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <div className="font-mono text-3xl font-bold" style={{ color: '#fff' }}>{value}</div>
                <div className="text-xs font-sans mt-1" style={{ color: '#333' }}>{label}</div>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Feature grid */}
      <div className="px-4 pb-16 max-w-4xl mx-auto w-full">
        <p className="text-[10px] uppercase tracking-[0.2em] font-sans mb-4 text-center" style={{ color: '#333' }}>
          Exercise modes &amp; features
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {FEATURES.map((f, i) => <Card key={f.title} {...f} delay={0.05 * (i + 1)} />)}
        </div>
      </div>
    </div>
  )
}
