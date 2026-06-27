import { useApp } from '../context/AppContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/Toast.jsx'
import { shouldUnlock, getNextLetter } from '../utils/letterUnlocker.js'
import { ACHIEVEMENTS, checkNewAchievements } from '../utils/achievements.js'
import { API } from '../context/AuthContext.jsx'
import { v4 as uuidv4 } from 'uuid'

export function useProgress() {
  const { state, dispatch } = useApp()
  const { user, token }     = useAuth()
  const toast               = useToast()

  // ── Save a completed session ──────────────────────────────────────────────
  function saveSession({ wpm, accuracy, duration, errors, keyStats, mode }) {
    const session = {
      id: uuidv4(),
      date: new Date().toISOString(),
      wpm, accuracy, duration, errors: errors || 0,
      mode: mode || 'letters',
      lessonLevel: state.unlockedLetters.length,
      keyStats: keyStats || {},
    }
    dispatch({ type: 'ADD_SESSION', payload: session })

    // Update consecutive high-accuracy counter
    const isHigh = accuracy >= 85
    const newConsecutive = isHigh ? state.consecutiveHighAccuracy + 1 : 0
    dispatch({ type: 'SET_CONSECUTIVE', payload: newConsecutive })

    // Check letter unlock
    const unlock = shouldUnlock(state.unlockedLetters, keyStats || {}, accuracy, newConsecutive, state.settings.layout)
    let newLetter = null
    if (unlock) {
      newLetter = getNextLetter(state.unlockedLetters, state.settings.layout)
      if (newLetter) dispatch({ type: 'UNLOCK_LETTER', payload: newLetter })
    }

    // ── Achievements ──────────────────────────────────────────────────────
    const alreadyUnlocked = new Set(state.sessions.flatMap((s) => s.achievements || []))
    const modesUsed = [...new Set(state.sessions.map((s) => s.mode)), mode].filter(Boolean)
    const totalWords = Math.round(state.sessions.reduce((s, x) => s + (x.wpm * x.duration) / 60, 0) + (wpm * duration) / 60)

    const checkStats = {
      sessions:    state.sessions.length + 1,
      bestWpm:     Math.max(wpm, ...state.sessions.map((s) => s.wpm)),
      lastAccuracy: accuracy,
      streak:      user?.streak_days ?? 0,
      letters:     state.unlockedLetters.length + (newLetter ? 1 : 0),
      totalWords,
      modes:       modesUsed,
    }

    const newAchievements = checkNewAchievements(checkStats, alreadyUnlocked)
    for (const id of newAchievements) {
      const ach = ACHIEVEMENTS.find((a) => a.id === id)
      if (ach) toast.showAchievement(ach)
    }
    if (newAchievements.length) {
      dispatch({ type: 'ADD_SESSION', payload: { ...session, achievements: newAchievements } })
    }

    // ── Sync to server when logged in ─────────────────────────────────────
    if (user && token) {
      fetch(`${API}/api/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: session.id, wpm, accuracy, duration, errors: errors || 0, mode: mode || 'letters', keyStats }),
      }).catch(() => {}) // silent — offline-friendly
    }

    return { session, newLetter }
  }

  function resetProgress() { dispatch({ type: 'RESET_PROGRESS' }) }

  function getPersonalBest() {
    if (!state.sessions.length) return 0
    return Math.max(...state.sessions.map((s) => s.wpm))
  }

  function getSessionsInRange(days) {
    if (!days) return state.sessions
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - days)
    return state.sessions.filter((s) => new Date(s.date) >= cutoff)
  }

  return {
    sessions: state.sessions,
    unlockedLetters: state.unlockedLetters,
    consecutiveHighAccuracy: state.consecutiveHighAccuracy,
    saveSession, resetProgress, getPersonalBest, getSessionsInRange,
  }
}
