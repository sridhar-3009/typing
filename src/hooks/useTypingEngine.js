import { useState, useRef, useCallback, useEffect } from 'react'
import { useStats } from './useStats.js'
import { useSound } from './useSound.js'

// char states
export const CHAR_DEFAULT = 'default'
export const CHAR_CORRECT = 'correct'
export const CHAR_INCORRECT = 'incorrect'

export function useTypingEngine({ text, onComplete, onKeystroke }) {
  const [charStates, setCharStates] = useState(() => Array(text.length).fill(CHAR_DEFAULT))
  const [cursor, setCursor] = useState(0)
  const [isStarted, setIsStarted] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const keyStatsRef = useRef({}) // per-key: { correct, incorrect, times: [] }
  const lastPressTimeRef = useRef(null)

  const stats = useStats()
  const { playClick, playError } = useSound()

  // Reset when text changes
  useEffect(() => {
    setCharStates(Array(text.length).fill(CHAR_DEFAULT))
    setCursor(0)
    setIsStarted(false)
    setIsFinished(false)
    keyStatsRef.current = {}
    lastPressTimeRef.current = null
    stats.resetStats()
  }, [text])

  const handleKeyPress = useCallback((key) => {
    if (isFinished) return

    if (key === 'Backspace') {
      if (cursor > 0) {
        const newCursor = cursor - 1
        setCursor(newCursor)
        setCharStates((prev) => {
          const next = [...prev]
          next[newCursor] = CHAR_DEFAULT
          return next
        })
      }
      return
    }

    // Only handle printable characters
    if (key.length !== 1) return

    if (!isStarted) {
      setIsStarted(true)
      stats.startTimer()
    }

    const expected = text[cursor]
    const isCorrect = key === expected

    const now = Date.now()
    const letter = expected?.toLowerCase()
    if (letter) {
      if (!keyStatsRef.current[letter]) {
        keyStatsRef.current[letter] = { correct: 0, incorrect: 0, times: [] }
      }
      const entry = keyStatsRef.current[letter]
      if (isCorrect) entry.correct++
      else entry.incorrect++
      if (lastPressTimeRef.current) {
        entry.times.push(now - lastPressTimeRef.current)
      }
    }
    lastPressTimeRef.current = now

    stats.recordKeystroke(isCorrect)
    if (onKeystroke) onKeystroke({ key, expected, isCorrect, cursor })

    if (isCorrect) playClick()
    else playError()

    setCharStates((prev) => {
      const next = [...prev]
      next[cursor] = isCorrect ? CHAR_CORRECT : CHAR_INCORRECT
      return next
    })

    const newCursor = cursor + 1
    setCursor(newCursor)

    if (newCursor >= text.length) {
      setIsFinished(true)
      stats.stopTimer()
      const finalStats = stats.getFinalStats()
      const keyStats = buildKeyStats(keyStatsRef.current)
      if (onComplete) onComplete({ ...finalStats, keyStats })
    }
  }, [cursor, isFinished, isStarted, text, stats, playClick, playError, onComplete, onKeystroke])

  function buildKeyStats(raw) {
    const result = {}
    for (const [letter, data] of Object.entries(raw)) {
      const avgMs = data.times.length
        ? Math.round(data.times.reduce((a, b) => a + b, 0) / data.times.length)
        : 0
      result[letter] = { correct: data.correct, incorrect: data.incorrect, avgMs }
    }
    return result
  }

  function forceComplete() {
    if (isFinished || !isStarted) return
    setIsFinished(true)
    stats.stopTimer()
    const finalStats = stats.getFinalStats()
    const keyStats   = buildKeyStats(keyStatsRef.current)
    if (onComplete) onComplete({ ...finalStats, keyStats })
  }

  return {
    charStates,
    cursor,
    isStarted,
    isFinished,
    wpm: stats.wpm,
    accuracy: stats.accuracy,
    elapsed: stats.elapsed,
    keyStats: buildKeyStats(keyStatsRef.current),
    handleKeyPress,
    forceComplete,
    resetEngine: () => {
      setCharStates(Array(text.length).fill(CHAR_DEFAULT))
      setCursor(0)
      setIsStarted(false)
      setIsFinished(false)
      keyStatsRef.current = {}
      lastPressTimeRef.current = null
      stats.resetStats()
    },
  }
}
