import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { getEntries, deleteEntry } from '../utils/api'
import CognitiveTags from '../components/CognitiveTags'

const EMOTION_EMOJI = {
  joy: '😊', sadness: '😢', anger: '😠',
  fear: '😰', disgust: '🤢', surprise: '😮', neutral: '😐',
}

export default function HistoryPage() {
  const [entries, setEntries] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)

  const load = async (p = 1) => {
    setLoading(true)
    try {
      const { data } = await getEntries(p, 10)
      setEntries(data.entries)
      setTotalPages(data.pages)
      setPage(p)
    } catch {
      toast.error('Failed to load entries.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(1) }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this entry?')) return
    try {
      await deleteEntry(id)
      toast.success('Entry deleted.')
      load(page)
    } catch {
      toast.error('Delete failed.')
    }
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-800">Journal History</h1>
        <p className="text-sm text-gray-400 mt-1">All your past entries, with emotion snapshots.</p>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-gray-400 py-10 justify-center">
          <span className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
          Loading entries…
        </div>
      ) : entries.length === 0 ? (
        <div className="card p-10 text-center text-gray-400 text-sm">
          No entries yet. Head to Journal to write your first one!
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {entries.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="card p-4 cursor-pointer hover:border-brand-200 transition-colors"
              onClick={() => setExpanded(expanded === entry.id ? null : entry.id)}
            >
              {/* Header row */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <span className="text-xl">
                    {EMOTION_EMOJI[entry.dominant_emotion] || '🫥'}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-gray-700 truncate leading-snug">
                      {entry.text?.slice(0, 80)}{entry.text?.length > 80 ? '…' : ''}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(entry.created_at).toLocaleDateString('en-US', {
                        weekday: 'short', month: 'short', day: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    (entry.sentiment_score || 0) > 0.1
                      ? 'bg-green-50 text-green-600'
                      : (entry.sentiment_score || 0) < -0.1
                      ? 'bg-red-50 text-red-500'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {(entry.sentiment_score || 0) > 0.1 ? 'Positive'
                      : (entry.sentiment_score || 0) < -0.1 ? 'Negative'
                      : 'Neutral'}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(entry.id) }}
                    className="text-gray-300 hover:text-red-400 transition-colors text-sm"
                  >
                    🗑
                  </button>
                </div>
              </div>

              {/* Expanded view */}
              {expanded === entry.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-3"
                >
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                    {entry.text}
                  </p>
                  {entry.cognitive_patterns?.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-400 mb-2">Patterns detected:</p>
                      <CognitiveTags patterns={entry.cognitive_patterns} />
                    </div>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span>Burnout risk: {Math.round((entry.burnout_risk || 0) * 100)}%</span>
                    <span className="capitalize">Dominant: {entry.dominant_emotion}</span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => load(page - 1)}
            disabled={page <= 1}
            className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
          >
            ← Prev
          </button>
          <span className="text-sm text-gray-400">{page} / {totalPages}</span>
          <button
            onClick={() => load(page + 1)}
            disabled={page >= totalPages}
            className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}
