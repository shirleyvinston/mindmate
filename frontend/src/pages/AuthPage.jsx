import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { login, register } from '../utils/api'
import { useAuthStore } from '../utils/store'

export default function AuthPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields.')
      return
    }
    setLoading(true)
    try {
      const { data } = mode === 'login'
        ? await login(form.email, form.password)
        : await register(form.name, form.email, form.password)
      setAuth(data.token, data.user)
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!')
      navigate('/')
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-purple-50
                    flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-brand-500 flex items-center justify-center
                          text-white font-bold text-2xl mx-auto mb-4 shadow-lg shadow-brand-200">
            M
          </div>
          <h1 className="text-2xl font-semibold text-gray-800">MindMate</h1>
          <p className="text-gray-400 text-sm mt-1">Your AI emotion intelligence journal</p>
        </div>

        {/* Card */}
        <div className="card p-6 shadow-sm">
          {/* Tab toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-5">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all capitalize
                  ${mode === m ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'}`}
              >
                {m === 'login' ? 'Sign in' : 'Sign up'}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {mode === 'register' && (
              <input
                className="input"
                placeholder="Your name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
              />
            )}
            <input
              className="input"
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
            />
            <input
              className="input"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary justify-center mt-1 py-2.5"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {mode === 'login' ? 'Signing in…' : 'Creating account…'}
                </>
              ) : mode === 'login' ? 'Sign in →' : 'Create account →'}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Your journal entries are encrypted and private.
        </p>
      </div>
    </div>
  )
}
