import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './utils/store'
import Layout from './components/Layout'
import JournalPage from './pages/JournalPage'
import HeatmapPage from './pages/HeatmapPage'
import InsightsPage from './pages/InsightsPage'
import HistoryPage from './pages/HistoryPage'
import AuthPage from './pages/AuthPage'

function PrivateRoute({ children }) {
  const token = useAuthStore((s) => s.token)
  return token ? children : <Navigate to="/auth" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<JournalPage />} />
        <Route path="heatmap" element={<HeatmapPage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="history" element={<HistoryPage />} />
      </Route>
    </Routes>
  )
}
