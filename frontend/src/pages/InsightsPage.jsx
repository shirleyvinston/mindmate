import { useState, useEffect } from 'react'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import { getInsights } from '../utils/api'
import { useAuthStore } from '../utils/store'
import CognitiveTags from '../components/CognitiveTags'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const TREND_ICON = { increasing: '↑', decreasing: '↓', stable: '→' }
const TREND_COLOR = { increasing: 'text-red-500', decreasing: 'text-green-500', stable: 'text-yellow-500' }

export default function InsightsPage() {
  const { user } = useAuthStore()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return
    getInsights(user.id)
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  if (loading) {
    return (
      <div className="p-6 flex items-center gap-2 text-sm text-gray-400">
        <span className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
        Loading insights…
      </div>
    )
  }

  if (!data || data.entry_count === 0) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold text-gray-800 mb-2">Weekly Insights</h1>
        <div className="card p-8 text-center text-gray-400 text-sm">
          No entries this week yet. Start journaling to unlock your insights!
        </div>
      </div>
    )
  }

  const chartLabels = data.daily_sentiment.map((d) => d.day)
  const chartValues = data.daily_sentiment.map((d) => d.avg_sentiment)

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Sentiment',
        data: chartValues,
        borderColor: '#7F77DD',
        backgroundColor: 'rgba(127,119,221,0.08)',
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: '#7F77DD',
        fill: true,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` Sentiment: ${ctx.raw > 0 ? '+' : ''}${ctx.raw.toFixed(2)}`,
        },
      },
    },
    scales: {
      y: {
        min: -1,
        max: 1,
        ticks: {
          font: { size: 11 },
          callback: (v) => (v > 0 ? '+' : '') + v.toFixed(1),
        },
        grid: { color: '#F3F4F6' },
      },
      x: {
        ticks: { font: { size: 11 } },
        grid: { display: false },
      },
    },
  }

  return (
    <div className="p-6 max-w-3xl flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-800">Weekly Insights</h1>
        <p className="text-sm text-gray-400 mt-1">Aggregated patterns from your last 7 days of journaling.</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { val: data.entry_count,                   lbl: 'Entries' },
          { val: `${data.positive_entry_pct}%`,       lbl: 'Positive' },
          { val: data.avg_sentiment != null
              ? (data.avg_sentiment > 0 ? '+' : '') + data.avg_sentiment.toFixed(2)
              : '—',                                  lbl: 'Avg sentiment' },
          { val: `${Math.round((data.avg_burnout_risk || 0) * 100)}%`, lbl: 'Burnout risk' },
        ].map(({ val, lbl }) => (
          <div key={lbl} className="card p-4 text-center">
            <div className="text-2xl font-semibold text-gray-800">{val}</div>
            <div className="text-xs text-gray-400 mt-1">{lbl}</div>
          </div>
        ))}
      </div>

      {/* Trend chart */}
      <div className="card p-5">
        <div className="section-label">Sentiment trend</div>
        <div className="h-44">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Top emotions */}
      <div className="card p-5">
        <div className="section-label">Dominant emotions this week</div>
        <div className="flex gap-3 flex-wrap">
          {data.top_emotions.map((e, i) => (
            <div key={e} className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-2">
              <span className="text-xs text-gray-400 font-medium">#{i + 1}</span>
              <span className="text-sm capitalize font-medium text-gray-700">{e}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Cognitive patterns */}
      {Object.keys(data.pattern_summary).length > 0 && (
        <div className="card p-5">
          <div className="section-label">Recurring cognitive patterns</div>
          <div className="flex flex-col gap-3">
            {Object.entries(data.pattern_summary).map(([pattern, count]) => (
              <div key={pattern} className="flex items-center justify-between">
                <CognitiveTags patterns={[pattern]} />
                <span className="text-xs text-gray-400 ml-2">{count}× this week</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Burnout trend */}
      <div className="card p-5">
        <div className="section-label">Burnout trajectory</div>
        <div className="flex items-center gap-3">
          <span className={`text-3xl font-bold ${TREND_COLOR[data.burnout_trend] || 'text-gray-500'}`}>
            {TREND_ICON[data.burnout_trend] || '→'}
          </span>
          <div>
            <div className="text-sm font-medium text-gray-700 capitalize">{data.burnout_trend}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              {data.burnout_trend === 'increasing'
                ? 'Stress markers are rising — consider recovery time.'
                : data.burnout_trend === 'decreasing'
                ? 'Great — stress is easing. Keep up what's working.'
                : 'Burnout risk is holding steady this week.'}
            </div>
          </div>
        </div>
      </div>

      {/* AI weekly insight */}
      {data.weekly_ai_insight && (
        <div className="card p-5 border-brand-100">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center">
              <span className="text-white text-xs">✦</span>
            </div>
            <span className="text-xs font-semibold text-brand-600 uppercase tracking-wider">
              Weekly AI Summary
            </span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{data.weekly_ai_insight}</p>
        </div>
      )}
    </div>
  )
}
