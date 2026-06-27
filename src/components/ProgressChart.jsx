import { useState, useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend } from 'recharts'
import { useProgress } from '../hooks/useProgress.js'

const FILTERS = [{ label: '7 days', days: 7 }, { label: '30 days', days: 30 }, { label: 'All time', days: null }]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2.5 shadow-2xl text-xs font-sans"
      style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
      <div className="mb-1" style={{ color: '#444' }}>{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}{p.dataKey === 'accuracy' ? '%' : ' WPM'}</strong>
        </div>
      ))}
    </div>
  )
}

export default function ProgressChart() {
  const [filterDays, setFilterDays] = useState(30)
  const { getSessionsInRange, getPersonalBest } = useProgress()
  const sessions = getSessionsInRange(filterDays)
  const pb       = getPersonalBest()

  const data = useMemo(() =>
    [...sessions].reverse().slice(-60).map((s) => ({
      date:     new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      wpm:      s.wpm,
      accuracy: s.accuracy,
    })), [sessions])

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-40 text-sm font-sans" style={{ color: '#333' }}>
        Complete a lesson to see your progress chart.
      </div>
    )
  }

  return (
    <div>
      <div className="flex gap-1.5 mb-5">
        {FILTERS.map(({ label, days }) => (
          <button key={label} onClick={() => setFilterDays(days)}
            className="px-3 py-1 rounded-lg text-xs font-sans transition-all"
            style={filterDays === days
              ? { background: '#fff', color: '#000', fontWeight: 600 }
              : { background: '#1a1a1a', border: '1px solid #222', color: '#555' }}>
            {label}
          </button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
          <XAxis dataKey="date" tick={{ fill: '#333', fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis yAxisId="wpm" domain={[0, 'auto']} tick={{ fill: '#333', fontSize: 10 }} tickLine={false} axisLine={false} width={28} />
          <YAxis yAxisId="acc" orientation="right" domain={[0, 100]} tick={{ fill: '#333', fontSize: 10 }} tickLine={false} axisLine={false} width={28} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ color: '#444', fontSize: 11 }} />
          {pb > 0 && (
            <ReferenceLine y={pb} yAxisId="wpm" stroke="#333" strokeDasharray="5 3"
              label={{ value: `PB: ${pb}`, fill: '#555', fontSize: 10, position: 'insideTopRight' }} />
          )}
          <Line yAxisId="wpm" type="monotone" dataKey="wpm"      name="WPM"       stroke="#fff" strokeWidth={1.5} dot={{ r: 2, fill: '#fff' }} activeDot={{ r: 4 }} />
          <Line yAxisId="acc" type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#555" strokeWidth={1.5} dot={{ r: 2, fill: '#555' }} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
