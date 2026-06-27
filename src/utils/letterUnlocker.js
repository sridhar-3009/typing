import { LAYOUTS } from './keyboardLayouts.js'

export const UNLOCK_ACCURACY_THRESHOLD = 92
export const UNLOCK_CONSECUTIVE_LESSONS = 3
export const CONSECUTIVE_ACCURACY_THRESHOLD = 85

/**
 * Returns the next letter to unlock given the current progress.
 * Returns null if all letters are unlocked.
 */
export function getNextLetter(unlockedLetters, layout = 'qwerty') {
  const order = LAYOUTS[layout]?.unlockOrder || LAYOUTS.qwerty.unlockOrder
  return order.find((l) => !unlockedLetters.includes(l)) || null
}

/**
 * Determines if a new letter should be unlocked based on session history.
 * keyStats: { [letter]: { correct, incorrect, avgMs } }
 * consecutiveHighAccuracy: number of consecutive lessons above 85%
 */
export function shouldUnlock(unlockedLetters, keyStats, sessionAccuracy, consecutiveHighAccuracy, layout = 'qwerty') {
  if (!unlockedLetters || unlockedLetters.length === 0) return false

  const next = getNextLetter(unlockedLetters, layout)
  if (!next) return false // all unlocked

  // Check per-key accuracy on all currently unlocked letters that were typed
  const typedLetters = unlockedLetters.filter((l) => keyStats[l] && (keyStats[l].correct + keyStats[l].incorrect) > 0)

  if (typedLetters.length === 0) return false

  const allAbove92 = typedLetters.every((l) => {
    const s = keyStats[l]
    const total = s.correct + s.incorrect
    return total > 0 && (s.correct / total) * 100 >= UNLOCK_ACCURACY_THRESHOLD
  })

  if (allAbove92) return true

  // Alternatively: 3 consecutive lessons above 85%
  if (consecutiveHighAccuracy >= UNLOCK_CONSECUTIVE_LESSONS && sessionAccuracy >= CONSECUTIVE_ACCURACY_THRESHOLD) {
    return true
  }

  return false
}

/**
 * Returns the full unlock order up to the current count.
 */
export function getUnlockOrder(layout = 'qwerty') {
  return LAYOUTS[layout]?.unlockOrder || LAYOUTS.qwerty.unlockOrder
}

/**
 * Computes per-key accuracy percentage from keyStats object.
 */
export function getKeyAccuracy(keyStats, letter) {
  const s = keyStats?.[letter]
  if (!s) return null
  const total = s.correct + s.incorrect
  if (total === 0) return null
  return Math.round((s.correct / total) * 100)
}

/**
 * Returns top N weakest keys (lowest accuracy).
 */
export function getWeakestKeys(keyStats, n = 3) {
  return Object.entries(keyStats)
    .map(([key, s]) => {
      const total = s.correct + s.incorrect
      return { key, accuracy: total > 0 ? (s.correct / total) * 100 : 100, total }
    })
    .filter((e) => e.total > 0)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, n)
}
