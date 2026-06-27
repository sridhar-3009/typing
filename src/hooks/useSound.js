import { useRef, useCallback } from 'react'
import { useApp } from '../context/AppContext.jsx'

// ── Correct keystroke ─────────────────────────────────────────────────────────
// Crisp, satisfying typewriter "tick": bright high-freq noise attack → mid resonance
function playCorrectSound(ctx, vol) {
  const now = ctx.currentTime

  // 1. High-frequency noise burst (the "click" of the key mechanism)
  const attackLen = Math.floor(ctx.sampleRate * 0.008)
  const attackBuf = ctx.createBuffer(1, attackLen, ctx.sampleRate)
  const attackData = attackBuf.getChannelData(0)
  for (let i = 0; i < attackLen; i++) attackData[i] = Math.random() * 2 - 1

  const attackSrc = ctx.createBufferSource()
  attackSrc.buffer = attackBuf

  const hiFilter = ctx.createBiquadFilter()
  hiFilter.type = 'bandpass'
  hiFilter.frequency.setValueAtTime(7000, now)
  hiFilter.frequency.exponentialRampToValueAtTime(3000, now + 0.006)
  hiFilter.Q.value = 0.6

  const attackGain = ctx.createGain()
  attackGain.gain.setValueAtTime(0.5 * vol, now)
  attackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008)

  // 2. Mid-range "thock" body (key hitting the plate)
  const bodyLen = Math.floor(ctx.sampleRate * 0.018)
  const bodyBuf = ctx.createBuffer(1, bodyLen, ctx.sampleRate)
  const bodyData = bodyBuf.getChannelData(0)
  for (let i = 0; i < bodyLen; i++) bodyData[i] = Math.random() * 2 - 1

  const bodySrc = ctx.createBufferSource()
  bodySrc.buffer = bodyBuf

  const midFilter = ctx.createBiquadFilter()
  midFilter.type = 'bandpass'
  midFilter.frequency.setValueAtTime(1800, now + 0.002)
  midFilter.frequency.exponentialRampToValueAtTime(600, now + 0.016)
  midFilter.Q.value = 1.2

  const bodyGain = ctx.createGain()
  bodyGain.gain.setValueAtTime(0.3 * vol, now + 0.002)
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)

  // 3. Subtle high resonance ping (mechanical character)
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(1100, now)
  osc.frequency.exponentialRampToValueAtTime(700, now + 0.012)
  const pingGain = ctx.createGain()
  pingGain.gain.setValueAtTime(0.04 * vol, now)
  pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012)

  attackSrc.connect(hiFilter); hiFilter.connect(attackGain); attackGain.connect(ctx.destination)
  bodySrc.connect(midFilter);  midFilter.connect(bodyGain);  bodyGain.connect(ctx.destination)
  osc.connect(pingGain);                                     pingGain.connect(ctx.destination)

  attackSrc.start(now);  attackSrc.stop(now + 0.01)
  bodySrc.start(now + 0.002); bodySrc.stop(now + 0.02)
  osc.start(now); osc.stop(now + 0.014)
}

// ── Wrong keystroke ───────────────────────────────────────────────────────────
// Soft low "thud" — clearly different, not harsh or alarming
function playWrongSound(ctx, vol) {
  const now = ctx.currentTime

  // Low-frequency noise thump
  const thumLen = Math.floor(ctx.sampleRate * 0.055)
  const thumBuf = ctx.createBuffer(1, thumLen, ctx.sampleRate)
  const thumData = thumBuf.getChannelData(0)
  for (let i = 0; i < thumLen; i++) thumData[i] = Math.random() * 2 - 1

  const thumSrc = ctx.createBufferSource()
  thumSrc.buffer = thumBuf

  const loFilter = ctx.createBiquadFilter()
  loFilter.type = 'lowpass'
  loFilter.frequency.setValueAtTime(280, now)
  loFilter.Q.value = 0.5

  const thumGain = ctx.createGain()
  thumGain.gain.setValueAtTime(0.4 * vol, now)
  thumGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)

  // Two descending soft tones — a gentle "uh-oh" chord
  const notes = [{ f: 260, t: 0 }, { f: 195, t: 0.045 }]
  notes.forEach(({ f, t }) => {
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, now + t)
    g.gain.linearRampToValueAtTime(0.07 * vol, now + t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.10)
    o.connect(g); g.connect(ctx.destination)
    o.start(now + t); o.stop(now + t + 0.11)
  })

  thumSrc.connect(loFilter); loFilter.connect(thumGain); thumGain.connect(ctx.destination)
  thumSrc.start(now); thumSrc.stop(now + 0.06)
}

export function useSound() {
  const { state } = useApp()
  const ctxRef = useRef(null)

  const getCtx = useCallback(() => {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)()
    return ctxRef.current
  }, [])

  const playClick = useCallback(() => {
    if (!state.settings.soundEnabled) return
    try {
      const ctx = getCtx()
      if (ctx.state === 'suspended') ctx.resume()
      playCorrectSound(ctx, state.settings.soundVolume ?? 0.5)
    } catch {}
  }, [state.settings.soundEnabled, state.settings.soundVolume, getCtx])

  const playError = useCallback(() => {
    if (!state.settings.soundEnabled) return
    try {
      const ctx = getCtx()
      if (ctx.state === 'suspended') ctx.resume()
      playWrongSound(ctx, state.settings.soundVolume ?? 0.5)
    } catch {}
  }, [state.settings.soundEnabled, state.settings.soundVolume, getCtx])

  return { playClick, playError }
}
