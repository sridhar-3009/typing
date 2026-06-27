import { useState, useRef, useCallback, useEffect } from 'react'

export function useStats() {
  const [wpm, setWpm] = useState(0)
  const [accuracy, setAccuracy] = useState(100)
  const [elapsed, setElapsed] = useState(0)
  const startTimeRef = useRef(null)
  const timerRef = useRef(null)
  const correctRef = useRef(0)
  const totalRef = useRef(0)
  const wpmWindowRef = useRef([]) // rolling window for smoothed WPM

  const startTimer = useCallback(() => {
    if (startTimeRef.current) return
    startTimeRef.current = Date.now()
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 1000)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const resetStats = useCallback(() => {
    stopTimer()
    startTimeRef.current = null
    correctRef.current = 0
    totalRef.current = 0
    wpmWindowRef.current = []
    setWpm(0)
    setAccuracy(100)
    setElapsed(0)
  }, [stopTimer])

  const recordKeystroke = useCallback((isCorrect) => {
    totalRef.current++
    if (isCorrect) correctRef.current++

    const now = Date.now()
    const start = startTimeRef.current

    if (start) {
      const minutesElapsed = (now - start) / 60000
      const rawWpm = minutesElapsed > 0
        ? Math.round((correctRef.current / 5) / minutesElapsed)
        : 0

      // Rolling 5-second window
      wpmWindowRef.current.push({ time: now, correct: correctRef.current })
      wpmWindowRef.current = wpmWindowRef.current.filter((e) => now - e.time <= 5000)

      let smoothedWpm = rawWpm
      if (wpmWindowRef.current.length >= 2) {
        const oldest = wpmWindowRef.current[0]
        const windowMinutes = (now - oldest.time) / 60000
        if (windowMinutes > 0) {
          const windowChars = correctRef.current - oldest.correct
          smoothedWpm = Math.round((windowChars / 5) / windowMinutes)
        }
      }

      setWpm(Math.max(0, smoothedWpm))
      setAccuracy(
        totalRef.current > 0
          ? Math.round((correctRef.current / totalRef.current) * 100)
          : 100
      )
    }
  }, [])

  const getFinalStats = useCallback(() => {
    const duration = startTimeRef.current
      ? Math.floor((Date.now() - startTimeRef.current) / 1000)
      : 0
    const minutesElapsed = duration / 60
    const finalWpm = minutesElapsed > 0
      ? Math.round((correctRef.current / 5) / minutesElapsed)
      : 0
    const finalAccuracy = totalRef.current > 0
      ? Math.round((correctRef.current / totalRef.current) * 100)
      : 100
    const errors = totalRef.current - correctRef.current

    return {
      wpm: finalWpm,
      accuracy: finalAccuracy,
      duration,
      errors,
      correct: correctRef.current,
      total: totalRef.current,
    }
  }, [])

  useEffect(() => () => stopTimer(), [stopTimer])

  return {
    wpm,
    accuracy,
    elapsed,
    startTimer,
    stopTimer,
    resetStats,
    recordKeystroke,
    getFinalStats,
  }
}
