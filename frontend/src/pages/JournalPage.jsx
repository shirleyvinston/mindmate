import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { analyzeEntry, getInsights } from '../utils/api'
import { useAuthStore } from '../utils/store'
import { useVoiceInput } from '../hooks/useVoiceInput'
import EmotionBars from '../components/EmotionBars'
import BurnoutRing from '../components/BurnoutRing'
import CognitiveTags from '../components/CognitiveTags'
import AIReflection from '../components/AIReflection'
import EmotionalWeather from '../components/EmotionalWeather'
import StatsGrid from '../components/StatsGrid'

export default function JournalPage() {
  const { user } = useAuthStore()
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [insights, setInsights] = useState(null)

  const { isListening, isSupported, error: voiceError, toggle } = useVoiceInput(
    (transcript) => setText(transcript)
  )

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0

  useEffect(() => {
    if (user?.id) {
      getInsights(user.id)
        .then((r) => setInsights(r.data))
        .catch(() => {})
    }
  }, [user])

  const handleAnalyze = async () => {
    if (text.trim().length < 10) {
      toast.error('Write at least a sentence before analyzing.')
      return
    }
    setLoading(true)
    setResult(null)
    try {
      const { data } = await analyzeEntry(text)
      setResult(data)
      toast.success('Analysis complete!')
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Analysis failed. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setText('')
    setResult(null)
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  return (
    <div className="flex gap-0 h-full">
      {/* ── Left: Journal ── */}
      <div className="flex-1 p-6 flex flex-col gap-5 overflow-y-auto border-r border-gray-100">
        {/* Header */}
        <div>
          <h1 className="text-xl font-semibold text-gray-800">Journal</h1>
          <p className="text-sm text-gray-400 mt-0.5">{today}</p>
        </div>

        {/* Text area */}
        <div className="card p-4 flex flex-col gap-3">
          {/* Voice button */}
          <div className="flex items-center gap-3">
            {isSupported && (
              <button
                onClick={() => toggle(text)}
                className={`btn-secondary text-xs gap-2 ${
                  isListening ? 'border-red-300 text-red-500 bg-red-50' : ''
                }`}
              >
                <span>{isListening ? '⏹' : '🎙'}</span>
                {isListening ? 'Stop recording' : 'Voice input'}
              </button>
            )}
            {isListening && (
              <span className="flex items-center gap-1 text-xs text-red-400">
                <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                Listening…
              </span>
            )}
            {voiceError && (
              <span className="text-xs text-red-400">{voiceError}</span>
            )}
          </div>

          <textarea
            className="w-full min-h-[180px] text-sm text-gray-700 leading-relaxed
                       resize-none outline-none placeholder-gray-300 bg-transparent"
            placeholder={`Start writing, or tap Voice input to speak...\n\nHow are you feeling today? What's on your mind?`}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <div className="flex justify-between items-center pt-2 border-t border-gray-100">
            <span className="text-xs text-gray-300">{wordCount} word{wordCount !== 1 ? 's' : ''}</span>
            <div className="flex gap-2">
              {text && (
                <button onClick={handleClear} className="btn-secondary text-xs py-1.5 px-3">
                  Clear
                </button>
              )}
              <button
                onClick={handleAnalyze}
                disabled={loading || !text.trim()}
                className="btn-primary text-xs py-1.5 px-4"
              >
                {loading ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analyzing…
                  </>
                ) : (
                  <>🧠 Analyze</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-4"
            >
              {/* Emotions */}
              <div className="card p-4">
                <div className="section-label">Detected emotions</div>
                <EmotionBars emotions={result.emotions} />
              </div>

              {/* Cognitive patterns */}
              <div className="card p-4">
                <div className="section-label">Cognitive patterns</div>
                <CognitiveTags patterns={result.cognitive_patterns} />
              </div>

              {/* AI Reflection */}
              <AIReflection text={result.ai_reflection} isLoading={loading} />
            </motion.div>
          )}

          {loading && !result && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AIReflection isLoading={true} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Right: Sidebar ── */}
      <div className="w-72 flex-shrink-0 p-5 flex flex-col gap-4 overflow-y-auto bg-gray-50">
        <EmotionalWeather weather={result?.emotional_weather} />
        <BurnoutRing risk={result?.burnout_risk ?? insights?.avg_burnout_risk ?? 0.3} />
        <StatsGrid insights={insights} />

        {/* Crisis resource */}
        <div className="rounded-xl border border-orange-100 bg-orange-50 p-3">
          <p className="text-xs text-orange-600 font-medium mb-1">Need support?</p>
          <p className="text-xs text-orange-500 leading-relaxed">
            iCall India: <strong>9152987821</strong><br />
            iHelp: <strong>9820466627</strong>
          </p>
        </div>
      </div>
    </div>
  )
}
