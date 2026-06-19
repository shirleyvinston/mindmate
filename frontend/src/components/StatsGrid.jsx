export default function StatsGrid({ insights }) {
  const stats = insights
    ? [
        { num: insights.entry_count,             label: 'Entries this week' },
        { num: `${insights.positive_entry_pct}%`, label: 'Positive entries' },
        { num: insights.avg_sentiment != null
            ? (insights.avg_sentiment > 0 ? '+' : '') + insights.avg_sentiment.toFixed(2)
            : '—',                               label: 'Avg sentiment' },
        { num: insights.burnout_trend === 'increasing' ? '↑'
            : insights.burnout_trend === 'decreasing' ? '↓' : '→',
                                                 label: 'Burnout trend' },
      ]
    : [
        { num: '—', label: 'Entries this week' },
        { num: '—', label: 'Positive entries' },
        { num: '—', label: 'Avg sentiment' },
        { num: '—', label: 'Burnout trend' },
      ]

  return (
    <div className="card p-4">
      <div className="section-label">This week</div>
      <div className="grid grid-cols-2 gap-3">
        {stats.map(({ num, label }) => (
          <div key={label} className="bg-gray-50 rounded-xl p-3">
            <div className="text-xl font-semibold text-gray-800">{num}</div>
            <div className="text-xs text-gray-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
