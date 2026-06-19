import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: 'mindmate-auth' }
  )
)

export const useJournalStore = create((set) => ({
  text: '',
  result: null,
  isAnalyzing: false,
  setText: (text) => set({ text }),
  setResult: (result) => set({ result }),
  setAnalyzing: (v) => set({ isAnalyzing: v }),
  reset: () => set({ text: '', result: null }),
}))
