const TAG_STYLES = {
  rumination:          { bg: '#EEEDFE', border: '#AFA9EC', text: '#3C3489' },
  catastrophizing:     { bg: '#FAECE7', border: '#F0997B', text: '#993C1D' },
  all_or_nothing:      { bg: '#FEF3C7', border: '#F59E0B', text: '#78350F' },
  positive_reframe:    { bg: '#EAF3DE', border: '#97C459', text: '#27500A' },
  self_compassion:     { bg: '#E1F5EE', border: '#5DCAA5', text: '#085041' },
  avoidance:           { bg: '#FAEEDA', border: '#EF9F27', text: '#633806' },
  mind_reading:        { bg: '#F0EDFE', border: '#8B5CF6', text: '#4C1D95' },
  emotional_reasoning: { bg: '#FEE2E2', border: '#FCA5A5', text: '#7F1D1D' },
  neutral_processing:  { bg: '#F3F4F6', border: '#D1D5DB', text: '#374151' },
}

const READABLE = {
  rumination:          'Rumination',
  catastrophizing:     'Catastrophizing',
  all_or_nothing:      'All-or-nothing',
  positive_reframe:    'Positive reframe ✨',
  self_compassion:     'Self-compassion 💚',
  avoidance:           'Avoidance',
  mind_reading:        'Mind-reading',
  emotional_reasoning: 'Emotional reasoning',
  neutral_processing:  'Neutral processing',
}

export default function CognitiveTags({ patterns = [] }) {
  if (!patterns.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {patterns.map((p) => {
        const s = TAG_STYLES[p] || TAG_STYLES.neutral_processing
        return (
          <span
            key={p}
            className="px-3 py-1 rounded-full text-xs font-medium border"
            style={{ background: s.bg, borderColor: s.border, color: s.text }}
          >
            {READABLE[p] || p}
          </span>
        )
      })}
    </div>
  )
}
