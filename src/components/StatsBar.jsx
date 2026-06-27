import { motion } from 'framer-motion'

function Pill({ label, value, color = '#fff' }) {
  return (
    <div className="flex flex-col items-center gap-1 min-w-[64px]">
      <span className="text-[10px] font-sans uppercase tracking-widest" style={{ color: '#444' }}>
        {label}
      </span>
      <motion.span
        key={value}
        initial={{ opacity: 0.4, y: -2 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.1 }}
        className="font-mono text-2xl font-bold"
        style={{ color }}
      >
        {value}
      </motion.span>
    </div>
  )
}

const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`

export default function StatsBar({ wpm, accuracy, elapsed, progress }) {
  const accColor = accuracy >= 95 ? '#fff' : accuracy >= 85 ? '#aaa' : '#ff4444'

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div
        className="flex items-center justify-between gap-4 flex-wrap px-6 py-4 rounded-2xl"
        style={{ background: '#111', border: '1px solid #1e1e1e' }}
      >
        <Pill label="WPM"      value={wpm}           />
        <Pill label="Accuracy" value={`${accuracy}%`} color={accColor} />
        <Pill label="Time"     value={fmt(elapsed)}   color="#aaa" />

        {/* Progress bar */}
        <div className="flex-1 min-w-[100px] flex flex-col gap-1.5">
          <span className="text-[10px] font-sans uppercase tracking-widest text-center" style={{ color: '#444' }}>
            Progress
          </span>
          <div className="w-full rounded-full overflow-hidden" style={{ height: '3px', background: '#222' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: '#fff' }}
              animate={{ width: `${Math.min(100, progress * 100)}%` }}
              transition={{ duration: 0.12 }}
            />
          </div>
          <span className="text-center font-mono text-[10px]" style={{ color: '#333' }}>
            {Math.round(progress * 100)}%
          </span>
        </div>
      </div>
    </div>
  )
}
