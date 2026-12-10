import { useEffect, useState } from 'react'
import {
  BarChart3,
  ChevronDown,
  CircleUserRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PiggyBank,
  Sun,
  Users,
  WalletCards,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../common'

const navigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Transactions', to: '/transactions', icon: WalletCards },
  { label: 'Savings', to: '/savings', icon: PiggyBank },
  { label: 'Groups', to: '/groups', icon: Users },
  { label: 'Analyzer', to: '/analyzer', icon: BarChart3 },
  { label: 'Profile', to: '/profile', icon: CircleUserRound },
]

function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [darkMode, setDarkMode] = useState(() =>
    document.documentElement.classList.contains('dark')
  )
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  const handleLogout = async () => {
    setLogoutError('')
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to sign out.')
      console.error('Unable to sign out.', error)
    }
  }

  return (
    <div className="app-shell">
      {drawerOpen && (
        <button
          aria-label="Close navigation menu"
          className="mobile-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className="app-sidebar"
        data-open={drawerOpen}
        aria-label="Main navigation"
      >
        <div className="app-sidebar__brand-row">
          <Link className="app-sidebar__brand" to="/dashboard">
            <img src="/logo.jpeg" alt="" />
            <strong>Caiakho</strong>
          </Link>
          <button
            aria-label="Close navigation menu"
            className="app-sidebar__close"
            onClick={() => setDrawerOpen(false)}
          >
            <X />
          </button>
        </div>

        <p className="app-sidebar__section-label">Workspace</p>
        <nav className="app-sidebar__nav">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `app-sidebar__link${isActive ? ' app-sidebar__link--active' : ''}`
              }
              key={to}
              to={to}
            >
              <Icon aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="app-sidebar__account">
          <div className="app-sidebar__account-info">
            <span className="app-sidebar__avatar">
              {(user?.email?.[0] || 'C').toUpperCase()}
            </span>
            <span className="app-sidebar__account-copy">
              <span>
                {user?.email || 'Caiakho user'}
              </span>
              <small>Personal account</small>
            </span>
            <ChevronDown aria-hidden="true" />
          </div>
          <Button
            className="app-sidebar__logout ui-button--block ui-button--align-start"
            onClick={handleLogout}
            variant="ghost"
          >
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
          {logoutError && (
            <p className="app-sidebar__error" role="alert">
              {logoutError}
            </p>
          )}
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="app-topbar__left">
            <button
              aria-label="Open navigation menu"
              className="app-icon-button app-menu-button"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu />
            </button>
            <span className="app-topbar__label">Your money space</span>
          </div>
          <div className="app-topbar__right">
            <button
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="app-icon-button"
              onClick={() => setDarkMode((current) => !current)}
            >
              {darkMode ? <Sun /> : <Moon />}
            </button>
            <span className="app-topbar__email">
              {user?.email}
            </span>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
