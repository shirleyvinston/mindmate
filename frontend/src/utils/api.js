import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT on every request
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('mindmate-auth')
  if (raw) {
    const { state } = JSON.parse(raw)
    if (state?.token) config.headers.Authorization = `Bearer ${state.token}`
  }
  return config
})

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('mindmate-auth')
      window.location.href = '/auth'
    }
    return Promise.reject(err)
  }
)

export default api

// ── Auth ──────────────────────────────────────────────
export const register = (name, email, password) =>
  api.post('/api/auth/register', { name, email, password })

export const login = (email, password) =>
  api.post('/api/auth/login', { email, password })

// ── Analyze ───────────────────────────────────────────
export const analyzeEntry = (text, saveEntry = true) =>
  api.post('/api/analyze/', { text, save_entry: saveEntry })

// ── Entries ───────────────────────────────────────────
export const getEntries = (page = 1, limit = 10) =>
  api.get('/api/entries/', { params: { page, limit } })

export const deleteEntry = (id) =>
  api.delete(`/api/entries/${id}`)

// ── Heatmap ───────────────────────────────────────────
export const getHeatmap = (userId) =>
  api.get(`/api/heatmap/${userId}`)

// ── Insights ──────────────────────────────────────────
export const getInsights = (userId) =>
  api.get(`/api/insights/${userId}`)
