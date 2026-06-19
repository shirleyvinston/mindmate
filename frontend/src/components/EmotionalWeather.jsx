export default function EmotionalWeather({ weather }) {
  if (!weather) {
    return (
      <div className="card p-4">
        <div className="section-label">Emotional weather</div>
        <p className="text-sm text-gray-400 italic">Analyze an entry to see your forecast.</p>
      </div>
    )
  }

  return (
    <div className="card p-4">
      <div className="section-label">Emotional weather</div>
      <div className="flex items-center gap-4">
        <span className="text-4xl">{weather.icon}</span>
        <div>
          <div className="font-semibold text-gray-800 text-base">{weather.label}</div>
          <div className="text-sm text-gray-500 mt-0.5">{weather.description}</div>
        </div>
      </div>
    </div>
  )
}
