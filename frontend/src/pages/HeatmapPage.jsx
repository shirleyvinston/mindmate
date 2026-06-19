import { useState, useEffect } from 'react'
import { getHeatmap } from '../utils/api'
import { useAuthStore } from '../utils/store'

const MOOD_COLORS = {
  great:   { bg: '#1D9E75', label: 'Great' },
  good:    { bg: '#5DCAA5', label: 'Good' },
  mixed:   { bg: '#EF9F27', label: 'Mixed' },
  low:     { bg: '#F0997B', label: 'Low' },
  null:    { bg: '#F3F4F6', label: 'No entry' },
}
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function HeatmapPage() {
  const { user } = useAuthStore()
  const [cells, setCells] = useState([])
  const [tooltip, setTooltip] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return
    getHeatmap(user.id)
      .then((r) => setCells(r.data.cells))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  // Group into weeks (chunks of 7)
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

  // Week labels
  const weekLabels = weeks.map((w) => {
    const d = new Date(w[0]?.date)
    return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  })

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-800">Emotion Heatmap</h1>
        <p className="text-sm text-gray-400 mt-1">Your mood across the last 5 weeks, color-coded by emotional tone.</p>
      </div>

      <div className="card p-6">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-gray-400 py-8 justify-center">
            <span className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
            Loading heatmap…
          </div>
        ) : (
          <>
            {/* Day labels */}
            <div className="flex gap-2 mb-2 ml-14">
              {DAYS.map((d) => (
                <div key={d} className="flex-1 text-center text-xs text-gray-300 font-medium">{d}</div>
              ))}
            </div>

            {/* Grid */}
            <div className="flex flex-col gap-2">
              {weeks.map((week, wi) => (
                <div key={wi} className="flex items-center gap-2">
                  <span className="text-xs text-gray-300 w-12 text-right flex-shrink-0">{weekLabels[wi]}</span>
                  {week.map((cell, di) => {
                    const mood = cell?.mood ?? null
                    const color = MOOD_COLORS[mood] || MOOD_COLORS.null
                    return (
                      <div
                        key={di}
                        className="flex-1 aspect-square rounded-md heatmap-cell cursor-pointer"
                        style={{ background: color.bg }}
                        onMouseEnter={() => setTooltip({
                          date: cell?.date,
                          mood: color.label,
                          count: cell?.entry_count || 0,
                        })}
                        onMouseLeave={() => setTooltip(null)}
                      />
                    )
                  })}
                </div>
              ))}
            </div>

            {/* Tooltip */}
            <div className="mt-4 h-6">
              {tooltip && (
                <p className="text-sm text-gray-500">
                  <strong>{tooltip.date}</strong> — {tooltip.mood}
                  {tooltip.count > 0 && ` · ${tooltip.count} entr${tooltip.count > 1 ? 'ies' : 'y'}`}
                </p>
              )}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100 flex-wrap">
              <span className="text-xs text-gray-400">Mood:</span>
              {Object.entries(MOOD_COLORS).map(([key, val]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm" style={{ background: val.bg }} />
                  <span className="text-xs text-gray-400">{val.label}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
