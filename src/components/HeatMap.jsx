import { useState } from 'react'
import { getLayout } from '../utils/keyboardLayouts.js'
import { useApp } from '../context/AppContext.jsx'
import { getFingerColor, getFingerForKey, getFingerTint } from '../utils/fingerMap.js'

// Heat overlay is B&W — just brightness variation
function heatStyle(accuracy) {
  if (accuracy === null) return { bg: '#0e0e0e', color: '#2a2a2a' }
  if (accuracy >= 95)    return { bg: 'rgba(255,255,255,0.12)', color: '#fff' }
  if (accuracy >= 85)    return { bg: 'rgba(255,255,255,0.07)', color: '#aaa' }
  if (accuracy >= 70)    return { bg: 'rgba(255,100,100,0.10)', color: '#cc6666' }
  return                        { bg: 'rgba(255,40,40,0.14)',   color: '#ff4444' }
}

const SW = { Backspace: 64, Tab: 56, CapsLock: 64, Enter: 80, Shift: 96 }

export default function HeatMap({ sessions }) {
  const { state }   = useApp()
  const layoutData  = getLayout(state.settings.layout)
  const [tip, setTip] = useState(null)

  const agg = {}
  for (const s of sessions || []) {
    for (const [k, d] of Object.entries(s.keyStats || {})) {
      if (!agg[k]) agg[k] = { correct: 0, incorrect: 0, times: [] }
      agg[k].correct += d.correct; agg[k].incorrect += d.incorrect
      if (d.avgMs) agg[k].times.push(d.avgMs)
    }
  }

  function kd(keyChar) {
    const d = agg[keyChar === 'Space' ? ' ' : keyChar.toLowerCase()]
    if (!d) return { accuracy: null, avgMs: null, total: 0 }
    const total = d.correct + d.incorrect
    return {
      accuracy: total > 0 ? Math.round((d.correct / total) * 100) : null,
      avgMs: d.times.length ? Math.round(d.times.reduce((a, b) => a + b, 0) / d.times.length) : null,
      total,
    }
  }

  return (
    <div className="relative">
      <div className="rounded-2xl p-3 space-y-1.5"
        style={{ background: '#0a0a0a', border: '1px solid #1a1a1a' }}>
        {layoutData.rows.map((row, ri) => (
          <div key={ri} className="flex gap-1 justify-center">
            {row.map((keyChar, ki) => {
              const { accuracy, avgMs, total } = kd(keyChar)
              const heat  = heatStyle(accuracy)
              const lc    = keyChar === 'Space' ? ' ' : keyChar.toLowerCase()
              const finger = getFingerForKey(lc, state.settings.layout)
              const fc    = getFingerColor(finger)
              const wStyle = SW[keyChar] ? { minWidth: SW[keyChar] } : keyChar === 'Space' ? { flex: 1 } : { width: 40 }
              return (
                <div key={ki}
                  className="h-10 rounded-lg flex items-center justify-center text-[11px] font-mono cursor-pointer transition-transform hover:scale-110"
                  style={{
                    ...wStyle,
                    background: heat.bg,
                    color: heat.color,
                    border: `1px solid ${total > 0 ? `${fc.hex}22` : '#1a1a1a'}`,
                  }}
                  onMouseEnter={(e) => setTip({ key: keyChar, accuracy, avgMs, total, x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setTip(null)}
                >
                  {keyChar === 'Space' ? '' : keyChar.toUpperCase().slice(0, 5)}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-3 justify-center flex-wrap">
        {[['≥95%', '#fff'], ['85–94%', '#aaa'], ['70–84%', '#cc6666'], ['<70%', '#ff4444'], ['No data', '#2a2a2a']].map(([label, color]) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
            <span className="text-[10px] font-sans" style={{ color: '#333' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Tooltip */}
      {tip && (
        <div className="fixed z-50 rounded-xl px-3 py-2.5 shadow-2xl pointer-events-none text-xs font-sans"
          style={{ left: tip.x + 14, top: tip.y - 72, background: '#1a1a1a', border: '1px solid #282828' }}>
          <div className="font-mono font-bold text-sm uppercase mb-1.5 text-white">{tip.key}</div>
          {tip.total > 0 ? (
            <>
              <div style={{ color: '#888' }}>Accuracy: <span style={{ color: '#fff' }}>{tip.accuracy}%</span></div>
              <div style={{ color: '#888' }}>Avg speed: <span style={{ color: '#aaa' }}>{tip.avgMs}ms</span></div>
              <div style={{ color: '#888' }}>Typed: <span style={{ color: '#666' }}>{tip.total}×</span></div>
            </>
          ) : <div style={{ color: '#333' }}>No data yet</div>}
        </div>
      )}
    </div>
  )
}
