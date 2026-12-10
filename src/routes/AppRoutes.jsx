import { Navigate, Route, Routes } from 'react-router-dom'
import {
  BarChart3,
  CircleUserRound,
  LayoutDashboard,
  PiggyBank,
  Users,
  WalletCards,
} from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import LandingPage from '../pages/LandingPage'
import WorkspacePage from '../pages/WorkspacePage'
import ProtectedRoute from './ProtectedRoute'

const pages = [
  {
    path: 'dashboard',
    title: 'Dashboard',
    description: 'A clear view of your finances and what matters today.',
    icon: LayoutDashboard,
  },
  {
    path: 'transactions',
    title: 'Transactions',
    description: 'Keep track of money coming in and going out.',
    icon: WalletCards,
  },
  {
    path: 'savings',
    title: 'Savings',
    description: 'Set goals and make progress at your own pace.',
    icon: PiggyBank,
  },
  {
    path: 'groups',
    title: 'Groups',
    description: 'Manage shared expenses with the people in your life.',
    icon: Users,
  },
  {
    path: 'analyzer',
    title: 'Analyzer',
    description: 'Understand your spending patterns and budget.',
    icon: BarChart3,
  },
  {
    path: 'profile',
    title: 'Profile',
    description: 'Manage your personal account and preferences.',
    icon: CircleUserRound,
  },
]

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {pages.map((page) => (
          <Route
            element={<WorkspacePage {...page} />}
            key={page.path}
            path={`/${page.path}`}
          />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes