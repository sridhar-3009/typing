import { motion } from 'framer-motion'
import { getUnlockOrder } from '../utils/letterUnlocker.js'
import { useApp } from '../context/AppContext.jsx'

export default function LetterProgress({ unlockedLetters }) {
  const { state } = useApp()
  const order = getUnlockOrder(state.settings.layout)

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="text-[10px] font-sans uppercase tracking-widest" style={{ color: '#444' }}>
          Letters — {unlockedLetters.length} / {order.length} unlocked
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {order.map((letter, i) => {
          const unlocked = unlockedLetters.includes(letter)
          const isNext   = !unlocked && unlockedLetters.length === i
          return (
            <motion.div
              key={letter}
              layout
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              className="w-8 h-8 rounded-lg flex items-center justify-center font-mono text-sm font-semibold"
              style={
                unlocked
                  ? { background: '#fff', color: '#000' }
                  : isNext
                  ? { background: 'transparent', border: '1.5px dashed #444', color: '#555' }
                  : { background: 'transparent', border: '1px solid #1e1e1e', color: '#2a2a2a' }
              }
              title={unlocked ? 'Unlocked' : isNext ? 'Next to unlock' : 'Locked'}
            >
              {letter.toUpperCase()}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
