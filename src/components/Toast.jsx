import { motion, AnimatePresence } from 'framer-motion'
import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)
export const useToast = () => useContext(ToastContext)

let _id = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const show = useCallback((message, opts = {}) => {
    const id = ++_id
    const toast = { id, message, icon: opts.icon || null, duration: opts.duration ?? 3500 }
    setToasts((t) => [...t.slice(-3), toast])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), toast.duration)
  }, [])

  const showAchievement = useCallback((achievement) => {
    show(`${achievement.icon}  ${achievement.label} unlocked`, { duration: 4500 })
  }, [show])

  return (
    <ToastContext.Provider value={{ show, showAchievement }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 60, scale: 0.92 }}
              animate={{ opacity: 1, x: 0,  scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-sans shadow-2xl pointer-events-auto"
              style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', color: '#e8e8e8', maxWidth: 280 }}
            >
              {t.icon && <span>{t.icon}</span>}
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
