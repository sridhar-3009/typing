import { useState, useCallback, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import TypingArea from '../components/TypingArea.jsx'
import StatsBar from '../components/StatsBar.jsx'
import Keyboard from '../components/Keyboard.jsx'
import LetterProgress from '../components/LetterProgress.jsx'
import ResultCard from '../components/ResultCard.jsx'
import ExerciseSelector from '../components/ExerciseSelector.jsx'
import { useTypingEngine } from '../hooks/useTypingEngine.js'
import { useProgress } from '../hooks/useProgress.js'
import { useApp } from '../context/AppContext.jsx'
import { getExerciseText } from '../utils/textGenerator.js'

const TIME_LIMITS = { time15: 15, time30: 30, time60: 60, time120: 120 }

export default function LessonPage() {
  const { state }                                          = useApp()
  const { unlockedLetters, saveSession, getPersonalBest } = useProgress()
  const navigate                                          = useNavigate()

  const [mode, setMode]             = useState('letters')
  const [customText, setCustomText] = useState('')
  const [customDraft, setCustomDraft] = useState('')
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [text, setText]             = useState(() =>
    getExerciseText('letters', unlockedLetters, state.settings.lessonLength)
  )
  const [result, setResult]         = useState(null)
  const [pressedKey, setPressedKey] = useState(null)
  const [timeLeft, setTimeLeft]     = useState(null)
  const pressedKeyTimer             = useRef(null)
  const sessionBest                 = useRef(0)
  const engineRef                   = useRef(null)

  const isTimedMode   = mode in TIME_LIMITS
  const timeLimitSecs = TIME_LIMITS[mode] ?? null

  const handleComplete = useCallback(({ wpm, accuracy, duration, errors, keyStats }) => {
    sessionBest.current = Math.max(sessionBest.current, wpm)
    const { newLetter } = saveSession({ wpm, accuracy, duration, errors, keyStats, mode })
    setResult({ wpm, accuracy, duration, errors, keyStats, newLetter, sessionBestWpm: sessionBest.current })
    setTimeLeft(null)
  }, [saveSession, mode])

  const handleKeystroke = useCallback(({ key }) => {
    const k = key === ' ' ? 'Space' : key
    setPressedKey(k)
    clearTimeout(pressedKeyTimer.current)
    pressedKeyTimer.current = setTimeout(() => setPressedKey(null), 110)
  }, [])

  const engine = useTypingEngine({ text, onComplete: handleComplete, onKeystroke: handleKeystroke })
  engineRef.current = engine

  // ── Time-attack countdown starts when user begins typing ──────────────────
  useEffect(() => {
    if (!isTimedMode || !engine.isStarted || result) return
    setTimeLeft(timeLimitSecs)
  }, [engine.isStarted]) // eslint-disable-line

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) {
      if (timeLeft === 0) engineRef.current?.forceComplete()
      return
    }
    const t = setTimeout(() => setTimeLeft((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft])

  // ── Text helpers ──────────────────────────────────────────────────────────
  const newText = useCallback((m = mode, ct = customText) =>
    getExerciseText(m, unlockedLetters, state.settings.lessonLength, ct),
    [mode, customText, unlockedLetters, state.settings.lessonLength]
  )

  function handleModeChange(m) {
    if (m === 'custom') { setShowCustomInput(true); setMode(m); return }
    setShowCustomInput(false)
    const t = getExerciseText(m, unlockedLetters, state.settings.lessonLength)
    setMode(m); setText(t); setResult(null); setTimeLeft(null); engine.resetEngine()
  }

  function startCustomText() {
    const t = customDraft.trim(); if (!t) return
    setCustomText(t); setShowCustomInput(false)
    setText(t); setResult(null); setTimeLeft(null); engine.resetEngine()
  }

  function handleNext()  { const t = newText(); setText(t); setResult(null); setTimeLeft(null); engine.resetEngine() }
  function handleRetry() { setResult(null); setTimeLeft(null); engine.resetEngine() }

  const nextKey  = text[engine.cursor] === ' ' ? 'Space' : text[engine.cursor]
  const progress = engine.cursor / Math.max(text.length, 1)

  return (
    <div className="flex flex-col items-center gap-4 px-4 py-6 min-h-screen">
      {mode === 'letters' && <LetterProgress unlockedLetters={unlockedLetters} />}

      <ExerciseSelector mode={mode} onChange={handleModeChange} />

      {/* Custom text input panel */}
      <AnimatePresence>
        {showCustomInput && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}
            className="w-full max-w-3xl rounded-2xl"
            style={{ border: '1px solid #1e1e1e', background: '#111' }}>
            <div className="p-4 space-y-3">
              <p className="text-xs font-sans" style={{ color: '#444' }}>
                Paste or type your text, then click Start.
              </p>
              <textarea rows={4} value={customDraft} onChange={(e) => setCustomDraft(e.target.value)}
                placeholder="Paste any text here…"
                className="w-full rounded-xl p-3 text-sm font-sans resize-none focus:outline-none"
                style={{ background: '#1a1a1a', border: '1px solid #282828', color: '#ccc' }} />
              <div className="flex gap-2">
                <button onClick={startCustomText}
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold font-sans"
                  style={{ background: customDraft.trim() ? '#fff' : '#222', color: customDraft.trim() ? '#000' : '#555' }}>
                  Start Typing
                </button>
                <button onClick={() => { setShowCustomInput(false); handleModeChange('letters') }}
                  className="px-4 py-1.5 rounded-xl text-xs font-sans"
                  style={{ background: '#1a1a1a', border: '1px solid #222', color: '#555' }}>
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timed-mode countdown / start prompt */}
      {isTimedMode && !result && !showCustomInput && (
        <div className="h-14 flex items-center justify-center">
          {!engine.isStarted ? (
            <p className="text-sm font-sans" style={{ color: '#333' }}>
              Start typing to begin the{' '}
              <strong style={{ color: '#666' }}>
                {timeLimitSecs < 60 ? `${timeLimitSecs}s` : `${timeLimitSecs / 60} min`}
              </strong>{' '}countdown
            </p>
          ) : (
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-5xl font-bold"
                style={{ color: (timeLeft ?? timeLimitSecs) <= 5 ? '#ff4444' : '#fff', transition: 'color 0.3s' }}>
                {timeLeft ?? timeLimitSecs}
              </span>
              <span className="text-sm font-sans" style={{ color: '#333' }}>s</span>
            </div>
          )}
        </div>
      )}

      {/* Stats bar */}
      {!showCustomInput && (
        <StatsBar
          wpm={engine.wpm}
          accuracy={engine.accuracy}
          elapsed={engine.elapsed}
          progress={isTimedMode
            ? 1 - (timeLeft ?? timeLimitSecs) / timeLimitSecs
            : progress}
        />
      )}

      {/* Text area */}
      {!showCustomInput && (
        <TypingArea
          text={text}
          charStates={engine.charStates}
          cursor={engine.cursor}
          onKeyPress={engine.handleKeyPress}
          isFinished={engine.isFinished}
        />
      )}

      {/* Keyboard */}
      {!showCustomInput && (
        <Keyboard nextKey={nextKey} pressedKey={pressedKey} layout={state.settings.layout} />
      )}

      {/* Result modal */}
      <AnimatePresence>
        {result && (
          <ResultCard
            result={result}
            onNext={handleNext}
            onRetry={handleRetry}
            onViewStats={() => navigate('/stats')}
            personalBest={getPersonalBest()}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
