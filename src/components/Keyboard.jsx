import { motion, AnimatePresence } from 'framer-motion'
import { getFingerForKey, getFingerColor, getFingerTint, FINGER_COLORS, FINGER_LEGEND_COLORS } from '../utils/fingerMap.js'
import { getLayout } from '../utils/keyboardLayouts.js'
import { useApp } from '../context/AppContext.jsx'

const SPECIAL_W = { Backspace: 64, Tab: 56, CapsLock: 64, Enter: 80, Shift: 96 }
const LABELS    = { Backspace: '⌫', Tab: 'Tab', CapsLock: 'Caps', Enter: '↵', Shift: '⇧', Space: '' }

// Which hand (0-3 = left, 4-7 = right, 8 = both)
const HAND = { 0:'L', 1:'L', 2:'L', 3:'L', 4:'R', 5:'R', 6:'R', 7:'R', 8:'B' }

// Left fingers in pinky→index order; right in index→pinky
const L_FINGERS = [0, 1, 2, 3]
const R_FINGERS = [4, 5, 6, 7]

function FingerBar({ fingerIdx, active }) {
  const color = getFingerColor(fingerIdx)
  return (
    <motion.div
      animate={{ y: active ? -5 : 0, height: active ? 28 : 18 }}
      transition={{ type: 'spring', stiffness: 500, damping: 22 }}
      style={{
        width: 18, borderRadius: '5px 5px 0 0',
        background: active ? color.hex : '#1c1c1c',
        border: `1.5px solid ${active ? color.hex : '#2a2a2a'}`,
        boxShadow: active ? `0 0 8px ${color.hex}88` : 'none',
      }}
    />
  )
}

function FingerIndicator({ finger }) {
  if (finger == null) return null
  const color  = getFingerColor(finger)
  const hand   = HAND[finger]

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={finger}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1,  y:  0 }}
        exit={{ opacity: 0,  y:  4 }}
        transition={{ duration: 0.15 }}
        className="flex items-end justify-center gap-8 py-2"
      >
        {/* Left hand */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-end gap-1">
            {L_FINGERS.map((f) => <FingerBar key={f} fingerIdx={f} active={f === finger} />)}
          </div>
          <div style={{ height: 10, width: 80, background: '#1a1a1a', border: '1px solid #222', borderRadius: '0 0 6px 6px' }} />
          <span className="text-[10px] font-sans mt-0.5" style={{ color: hand === 'L' ? color.hex : '#2a2a2a' }}>
            Left hand
          </span>
        </div>

        {/* Hint chip */}
        <motion.div
          key={`chip-${finger}`}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1,    opacity: 1 }}
          className="px-3 py-1.5 rounded-lg text-xs font-sans font-semibold text-center"
          style={{ background: `${color.hex}18`, border: `1px solid ${color.hex}44`, color: color.hex }}
        >
          {color.text}
        </motion.div>

        {/* Right hand */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-end gap-1 flex-row-reverse">
            {R_FINGERS.map((f) => <FingerBar key={f} fingerIdx={f} active={f === finger} />)}
          </div>
          <div style={{ height: 10, width: 80, background: '#1a1a1a', border: '1px solid #222', borderRadius: '0 0 6px 6px' }} />
          <span className="text-[10px] font-sans mt-0.5" style={{ color: hand === 'R' ? color.hex : '#2a2a2a' }}>
            Right hand
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

function Key({ keyChar, finger, isNext, isPressed }) {
  const color = getFingerColor(finger)
  const tint  = getFingerTint(finger)
  const label = LABELS[keyChar] ?? keyChar.toUpperCase()
  const wide  = keyChar in SPECIAL_W
  const wStyle = SPECIAL_W[keyChar]
    ? { minWidth: SPECIAL_W[keyChar] }
    : keyChar === 'Space' ? { flex: 1 } : { width: 40 }

  return (
    <motion.div
      animate={{ y: isPressed ? 3 : 0 }}
      transition={{ duration: 0.06, ease: 'easeOut' }}
      className="relative h-10 rounded-lg flex items-center justify-center select-none"
      style={{
        ...wStyle,
        fontSize: wide ? 10 : 12,
        fontFamily: 'var(--font-mono, monospace)',
        fontWeight: isNext ? 700 : 400,
        background: isNext ? color.hex : tint,
        border: `1.5px solid ${isNext ? color.hex : 'rgba(255,255,255,0.05)'}`,
        color: isNext ? '#fff' : 'rgba(200,200,210,0.5)',
        boxShadow: isPressed
          ? `0 1px 0 ${isNext ? color.shadow : 'rgba(0,0,0,0.7)'}`
          : isNext
          ? `0 4px 0 ${color.shadow}, 0 0 14px ${color.hex}44`
          : '0 3px 0 rgba(0,0,0,0.5)',
        transition: 'background 0.1s, border-color 0.1s, box-shadow 0.06s',
      }}
    >
      {isNext && (
        <span className="absolute inset-0 rounded-lg pointer-events-none"
          style={{ animation: 'ring 1.5s ease-out infinite' }} />
      )}
      {label}
    </motion.div>
  )
}

export default function Keyboard({ nextKey, pressedKey, layout = 'qwerty' }) {
  const { state } = useApp()
  if (!state.settings.showKeyboard) return null

  const layoutData = getLayout(layout)
  const nextNorm   = nextKey === 'Space' ? ' ' : nextKey?.toLowerCase()
  const nextFinger = nextNorm != null ? getFingerForKey(nextNorm, layout) : null

  return (
    <div className="w-full max-w-3xl mx-auto mt-2 select-none">

      {state.settings.showFingerGuide && <FingerIndicator finger={nextFinger} />}

      {/* Legend */}
      {state.settings.showFingerGuide && (
        <div className="flex gap-3 flex-wrap justify-center mb-2">
          {Object.entries(FINGER_COLORS).map(([f, color]) => (
            <div key={f} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ background: FINGER_LEGEND_COLORS[f] }} />
              <span className="text-[10px] font-sans" style={{ color: '#333' }}>{color.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Keys */}
      <div
        className="rounded-2xl p-3 space-y-1.5"
        style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', boxShadow: '0 8px 40px rgba(0,0,0,0.7)' }}
      >
        {layoutData.rows.map((row, ri) => (
          <div key={ri} className="flex gap-1 justify-center">
            {row.map((keyChar, ki) => {
              const lc       = keyChar === 'Space' ? ' ' : keyChar.toLowerCase()
              const finger   = getFingerForKey(lc, layout)
              const isNext   = nextNorm != null && (lc === nextNorm || keyChar === nextKey)
              const pressedN = pressedKey === 'Space' ? ' ' : pressedKey?.toLowerCase()
              const isPressed = pressedN != null && (lc === pressedN || keyChar === pressedKey)
              return <Key key={ki} keyChar={keyChar} finger={finger} isNext={isNext} isPressed={isPressed} />
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
