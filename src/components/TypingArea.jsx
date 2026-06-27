import { useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { CHAR_CORRECT, CHAR_INCORRECT } from '../hooks/useTypingEngine.js'
import { useApp } from '../context/AppContext.jsx'

function CharDisplay({ char, state, isCursor }) {
  const correct   = state === CHAR_CORRECT
  const incorrect = state === CHAR_INCORRECT
  const isSpace   = char === ' '

  return (
    <span className="relative inline-block" style={{ letterSpacing: isSpace ? '0.2em' : undefined }}>
      {/* Block cursor behind character */}
      {isCursor && (
        <span
          className="absolute inset-0 rounded-sm animate-blink"
          style={{ background: 'rgba(255,255,255,0.15)', outline: '1.5px solid rgba(255,255,255,0.7)' }}
        />
      )}
      <motion.span
        animate={incorrect ? { x: [0, -4, 4, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.2 }}
        className="relative"
        style={{
          color: correct
            ? '#ffffff'                            // bright white — correct
            : incorrect
            ? '#ff4444'                            // red — wrong
            : '#363636',                           // very dim — untyped
          background: incorrect ? 'rgba(255,40,40,0.1)' : 'transparent',
          borderRadius: incorrect ? '2px' : undefined,
          transition: 'color 50ms',
        }}
      >
        {isSpace ? ' ' : char}
      </motion.span>
    </span>
  )
}

export default function TypingArea({ text, charStates, cursor, onKeyPress, isFinished }) {
  const inputRef = useRef(null)
  const { state: appState } = useApp()

  const fontSize =
    appState.settings.fontSize === 'small' ? '1.2rem' :
    appState.settings.fontSize === 'large' ? '2.2rem' : '1.6rem'

  const handleKeyDown = useCallback((e) => {
    if (isFinished) return
    e.preventDefault()
    if (e.key === 'Backspace') { onKeyPress('Backspace'); return }
    if (e.key.length === 1) onKeyPress(e.key)
  }, [onKeyPress, isFinished])

  useEffect(() => { inputRef.current?.focus() }, [])

  return (
    <div
      className="relative w-full max-w-3xl mx-auto cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      <input
        ref={inputRef}
        className="absolute opacity-0 w-0 h-0 pointer-events-none"
        onKeyDown={handleKeyDown}
        readOnly
        autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
        aria-label="Typing input"
      />

      <div
        className="font-mono tracking-widest select-none rounded-2xl px-8 py-7"
        style={{
          fontSize,
          lineHeight: 2,
          background: '#111',
          border: '1px solid #1e1e1e',
          boxShadow: '0 4px 40px rgba(0,0,0,0.6)',
        }}
      >
        {text.split('').map((char, i) => (
          <CharDisplay
            key={i}
            char={char}
            state={charStates[i]}
            isCursor={i === cursor && !isFinished}
          />
        ))}
        {cursor >= text.length && !isFinished && (
          <span
            className="inline-block w-0.5 align-middle ml-0.5 animate-blink"
            style={{ height: `calc(${fontSize} * 1.1)`, background: '#fff' }}
          />
        )}
      </div>

      {cursor === 0 && (
        <p className="text-center text-sm mt-3 font-sans" style={{ color: '#333' }}>
          Click here and start typing…
        </p>
      )}
    </div>
  )
}
