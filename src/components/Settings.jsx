import { motion } from 'framer-motion'
import { X, Volume2, Monitor, Keyboard, Type, AlignLeft, AlertTriangle } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { useProgress } from '../hooks/useProgress.js'

const ROW = { borderBottom: '1px solid #1a1a1a' }

function Row({ label, icon: Icon, children }) {
  return (
    <div className="flex items-center justify-between py-3.5" style={ROW}>
      <span className="flex items-center gap-2.5 text-sm font-sans" style={{ color: '#888' }}>
        {Icon && <Icon size={14} style={{ color: '#444' }} />} {label}
      </span>
      {children}
    </div>
  )
}

function Toggle({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)}
      className="relative w-10 h-5 rounded-full transition-all"
      style={{ background: value ? '#fff' : '#222', border: '1px solid #333' }}>
      <span className="absolute top-0.5 w-4 h-4 rounded-full transition-transform"
        style={{ background: value ? '#000' : '#555', transform: value ? 'translateX(20px)' : 'translateX(2px)' }} />
    </button>
  )
}

function Sel({ value, options, onChange }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="rounded-lg px-2.5 py-1.5 text-sm font-sans focus:outline-none"
      style={{ background: '#1a1a1a', border: '1px solid #282828', color: '#ccc' }}>
      {options.map(({ label, value: v }) => (
        <option key={v} value={v} style={{ background: '#111' }}>{label}</option>
      ))}
    </select>
  )
}

export default function Settings({ onClose }) {
  const { state, dispatch } = useApp()
  const { resetProgress }   = useProgress()
  const s = state.settings
  const set = (key, value) => dispatch({ type: 'UPDATE_SETTING', key, value })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(6px)' }}>
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        style={{ background: '#111', border: '1px solid #222' }}
      >
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #1a1a1a' }}>
          <h2 className="font-semibold font-sans text-white">Settings</h2>
          <button onClick={onClose} style={{ color: '#444' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#ccc')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#444')}>
            <X size={18} />
          </button>
        </div>

        <div className="px-5 pb-5 max-h-[72vh] overflow-y-auto">
          <Row label="Keyboard Layout" icon={Keyboard}>
            <Sel value={s.layout} onChange={(v) => set('layout', v)}
              options={[{ label: 'QWERTY', value: 'qwerty' }, { label: 'Dvorak', value: 'dvorak' }, { label: 'Colemak', value: 'colemak' }]} />
          </Row>
          <Row label="Sound Effects" icon={Volume2}>
            <Toggle value={s.soundEnabled} onChange={(v) => set('soundEnabled', v)} />
          </Row>
          {s.soundEnabled && (
            <Row label="Volume">
              <div className="flex items-center gap-3">
                <input type="range" min={0} max={1} step={0.05} value={s.soundVolume}
                  onChange={(e) => set('soundVolume', parseFloat(e.target.value))} className="w-28" />
                <span className="text-xs font-mono w-8 text-right" style={{ color: '#888' }}>
                  {Math.round(s.soundVolume * 100)}%
                </span>
              </div>
            </Row>
          )}
          <Row label="Font Size" icon={Type}>
            <Sel value={s.fontSize} onChange={(v) => set('fontSize', v)}
              options={[{ label: 'Small', value: 'small' }, { label: 'Medium', value: 'medium' }, { label: 'Large', value: 'large' }]} />
          </Row>
          <Row label="Show Keyboard">
            <Toggle value={s.showKeyboard} onChange={(v) => set('showKeyboard', v)} />
          </Row>
          <Row label="Show Finger Guide">
            <Toggle value={s.showFingerGuide} onChange={(v) => set('showFingerGuide', v)} />
          </Row>
          <Row label="Lesson Length" icon={AlignLeft}>
            <Sel value={s.lessonLength} onChange={(v) => set('lessonLength', v)}
              options={[{ label: 'Short (20 words)', value: 'short' }, { label: 'Medium (40 words)', value: 'medium' }, { label: 'Long (70 words)', value: 'long' }]} />
          </Row>
          <div className="pt-4">
            <button
              onClick={() => { if (window.confirm('Reset all progress? This cannot be undone.')) { resetProgress(); onClose?.() } }}
              className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-sans"
              style={{ background: 'rgba(255,40,40,0.08)', border: '1px solid rgba(255,40,40,0.18)', color: '#ff4444' }}>
              <AlertTriangle size={13} /> Reset All Progress
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
