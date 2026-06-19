import { useState, useEffect } from 'react'

export default function AIReflection({ text = '', isLoading = false }) {
  const [displayed, setDisplayed] = useState('')

  useEffect(() => {
    if (!text) { setDisplayed(''); return }
    setDisplayed('')
    let i = 0
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1))
      i++
      if (i >= text.length) clearInterval(interval)
    }, 16)
    return () => clearInterval(interval)
  }, [text])

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-full bg-brand-500 flex items-center justify-center">
          <span className="text-white text-xs">✦</span>
        </div>
        <span className="text-xs font-semibold text-brand-600 uppercase tracking-wider">
          AI Reflection
        </span>
      </div>

      {isLoading ? (
        <div className="flex gap-1 items-center py-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-brand-400"
              style={{ animation: `blink 1.2s ${i * 0.2}s infinite` }}
            />
          ))}
          <span className="text-sm text-gray-400 ml-2">Reflecting on your entry…</span>
        </div>
      ) : text ? (
        <p className="text-sm text-gray-600 leading-relaxed">
          {displayed}
          {displayed.length < text.length && (
            <span className="inline-block w-0.5 h-4 bg-brand-400 ml-0.5 animate-pulse align-middle" />
          )}
        </p>
      ) : (
        <p className="text-sm text-gray-400 italic">
          Write and analyze an entry to receive a personalized reflection.
        </p>
      )}

      {text && (
        <p className="text-xs text-gray-300 mt-3 pt-3 border-t border-gray-100">
          I'm an AI companion, not a mental health professional.
        </p>
      )}
    </div>
  )
}
