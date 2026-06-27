import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Target, Clock, AlertCircle, Star, Unlock, ChevronRight, RotateCcw, BarChart2 } from 'lucide-react'
import { useEffect, useRef } from 'react'

function Confetti() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight
    const COLORS = ['#ffffff', '#cccccc', '#888888', '#555555', '#eeeeee']
    const particles = Array.from({ length: 120 }, () => ({
      x: canvas.width / 2, y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.9) * 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 6 + 2, rotation: Math.random() * 360,
      rotV: (Math.random() - 0.5) * 10, life: 1,
      decay: Math.random() * 0.016 + 0.008,
    }))
    let raf
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      let alive = false
      for (const p of particles) {
        if (p.life <= 0) continue
        alive = true
        p.x += p.vx; p.y += p.vy; p.vy += 0.26; p.vx *= 0.99
        p.rotation += p.rotV; p.life -= p.decay
        ctx.save(); ctx.globalAlpha = p.life
        ctx.translate(p.x, p.y); ctx.rotate(p.rotation * Math.PI / 180)
        ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.45)
        ctx.restore()
      }
      if (alive) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none rounded-2xl" />
}

function Row({ icon: Icon, label, value, bright }) {
  return (
    <div className="flex items-center justify-between py-2.5" style={{ borderBottom: '1px solid #1e1e1e' }}>
      <span className="flex items-center gap-2 text-sm font-sans" style={{ color: '#555' }}>
        <Icon size={13} style={{ color: '#333' }} /> {label}
      </span>
      <span className="font-mono font-semibold" style={{ color: bright ? '#fff' : '#aaa' }}>{value}</span>
    </div>
  )
}

export default function ResultCard({ result, onNext, onRetry, onViewStats, personalBest }) {
  if (!result) return null
  const { wpm, accuracy, duration, errors, keyStats, newLetter, sessionBestWpm } = result
  const isNewBest = wpm > 0 && wpm >= (personalBest || 0)
  const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`

  const weakest = Object.entries(keyStats || {})
    .map(([key, s]) => { const t = s.correct + s.incorrect; return { key, acc: t > 0 ? (s.correct / t) * 100 : 100, t } })
    .filter((e) => e.t > 0).sort((a, b) => a.acc - b.acc).slice(0, 3)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)' }}>
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.88, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="relative w-full max-w-md overflow-hidden rounded-2xl shadow-2xl"
        style={{ background: '#111', border: '1px solid #222' }}
      >
        {newLetter && <Confetti />}
        <div className="relative z-10 p-6">
          {/* Badge */}
          <div className="text-center mb-5">
            {newLetter ? (
              <motion.div
                initial={{ scale: 0, y: 14 }} animate={{ scale: 1, y: 0 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-3"
                style={{ background: '#1e1e1e', border: '1px solid #333', color: '#fff' }}
              >
                <Unlock size={13} />
                New letter unlocked: <span className="font-mono uppercase">{newLetter}</span>
              </motion.div>
            ) : isNewBest ? (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-3"
                style={{ background: '#1e1e1e', border: '1px solid #444', color: '#fff' }}>
                <Star size={13} /> New Personal Best!
              </div>
            ) : null}

            <motion.div
              initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.08, type: 'spring', stiffness: 260 }}
              className="font-mono font-bold" style={{ fontSize: 80, lineHeight: 1, color: '#fff' }}
            >
              {wpm}
            </motion.div>
            <div className="text-sm font-sans mt-1" style={{ color: '#444' }}>words per minute</div>
          </div>

          {/* Stats */}
          <Row icon={Target}      label="Accuracy"     value={`${accuracy}%`}        bright={accuracy >= 95} />
          <Row icon={Clock}       label="Time"         value={fmt(duration)} />
          <Row icon={AlertCircle} label="Errors"       value={errors} />
          {sessionBestWpm > 0 && <Row icon={Trophy}   label="Session Best" value={`${sessionBestWpm} WPM`} bright />}

          {/* Weakest keys */}
          {weakest.length > 0 && (
            <div className="mt-4">
              <p className="text-[10px] font-sans uppercase tracking-widest mb-2" style={{ color: '#333' }}>
                Weakest keys
              </p>
              <div className="flex gap-2 flex-wrap">
                {weakest.map(({ key, acc }) => (
                  <div key={key} className="rounded-xl px-3 py-2 text-center"
                    style={{ background: '#1a1a1a', border: '1px solid #222' }}>
                    <div className="font-mono text-base uppercase font-bold text-white">{key}</div>
                    <div className="text-xs font-sans mt-0.5"
                      style={{ color: acc >= 90 ? '#aaa' : acc >= 70 ? '#666' : '#ff4444' }}>
                      {Math.round(acc)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 mt-6">
            {[
              { label: 'Retry',  icon: RotateCcw,    onClick: onRetry,     primary: false },
              { label: 'Stats',  icon: BarChart2,    onClick: onViewStats, primary: false },
              { label: 'Next',   icon: ChevronRight, onClick: onNext,      primary: true  },
            ].map(({ label, icon: Icon, onClick, primary }) => (
              <button key={label} onClick={onClick}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-sans transition-all"
                style={primary
                  ? { background: '#fff', color: '#000', fontWeight: 600 }
                  : { background: '#1a1a1a', border: '1px solid #282828', color: '#888' }
                }
              >
                {label} <Icon size={13} />
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
