const RADIUS = 36
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function riskColor(risk) {
  if (risk >= 0.75) return '#E24B4A'
  if (risk >= 0.45) return '#EF9F27'
  return '#1D9E75'
}

function riskLabel(risk) {
  if (risk >= 0.75) return 'High risk'
  if (risk >= 0.45) return 'Moderate risk'
  return 'Low risk'
}

function riskDesc(risk) {
  if (risk >= 0.75) return 'Take a break. Significant stress markers detected.'
  if (risk >= 0.45) return 'Elevated tension this week. Monitor closely.'
  return 'Healthy emotional balance this week.'
}

export default function BurnoutRing({ risk = 0.45 }) {
  const offset = CIRCUMFERENCE - risk * CIRCUMFERENCE
  const color = riskColor(risk)
  const pct = Math.round(risk * 100)

  return (
    <div className="card p-4">
      <div className="section-label">Burnout risk</div>
      <div className="flex items-center gap-4">
        {/* Ring */}
        <div className="relative flex-shrink-0">
          <svg width="88" height="88" viewBox="0 0 88 88">
            <circle cx="44" cy="44" r={RADIUS} fill="none" stroke="#F3F4F6" strokeWidth="8" />
            <circle
              cx="44" cy="44" r={RADIUS}
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform="rotate(-90 44 44)"
              style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.4s' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-semibold text-gray-800">{pct}%</span>
          </div>
        </div>

        {/* Text */}
        <div>
          <div className="font-semibold text-gray-800 text-sm mb-1" style={{ color }}>
            {riskLabel(risk)}
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">{riskDesc(risk)}</p>
        </div>
      </div>
    </div>
  )
}
