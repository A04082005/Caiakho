
import { Routes, Route, Navigate } from 'react-router-dom'

import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import AuthPage from './pages/auth/AuthPage'
import OnboardingPage from './pages/onboarding/OnboardingPage'
import DashboardLayout from './pages/dashboard/DashboardLayout'
import AssistantHistoryPage from './pages/dashboard/AssistantHistoryPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/signup" element={<AuthPage />} />

      <Route path="/dashboard" element={<DashboardLayout />} />
      <Route path="/dashboard/history" element={<AssistantHistoryPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
