const EMOTION_COLORS = {
  joy:      { fill: '#1D9E75', bg: '#E1F5EE' },
  sadness:  { fill: '#185FA5', bg: '#DBEAFE' },
  anger:    { fill: '#A32D2D', bg: '#FEE2E2' },
  fear:     { fill: '#D85A30', bg: '#FFEDD5' },
  disgust:  { fill: '#6B46C1', bg: '#EDE9FE' },
  surprise: { fill: '#B45309', bg: '#FEF3C7' },
  neutral:  { fill: '#4B5563', bg: '#F3F4F6' },
}

const EMOJI = {
  joy: '😊', sadness: '😢', anger: '😠',
  fear: '😰', disgust: '🤢', surprise: '😮', neutral: '😐',
}

export default function EmotionBars({ emotions = [] }) {
  const sorted = [...emotions].sort((a, b) => b.score - a.score)

  return (
    <div className="space-y-3">
      {sorted.map((e) => {
        const colors = EMOTION_COLORS[e.label] || EMOTION_COLORS.neutral
        const pct = Math.round(e.score * 100)
        return (
          <div key={e.label} className="flex items-center gap-3">
            <span className="text-base w-6 text-center">{EMOJI[e.label] || '🫥'}</span>
            <span className="w-20 text-sm capitalize text-gray-600 font-medium">{e.label}</span>
            <div
              className="flex-1 h-2 rounded-full"
              style={{ background: colors.bg }}
            >
              <div
                className="emotion-fill h-2 rounded-full"
                style={{ width: `${pct}%`, background: colors.fill }}
              />
            </div>
            <span className="text-xs text-gray-400 w-9 text-right">{pct}%</span>
          </div>
        )
      })}
    </div>
  )
}
