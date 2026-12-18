
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  ChartColumn,
  Home,
  Menu,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
  Users,
  Wallet,
  X,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import WorkspaceSwitcher from '../../components/dashboard/WorkspaceSwitcher'
import MagneticButton from '../../components/common/MagneticButton'
import { getOnboardingProfile } from '../../services/profileService'
import './dashboard.css'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export default function DashboardLayout() {
  const location = useLocation()
  const { user } = useAuth()
  const [profileFullName, setProfileFullName] = useState(() => {
    const fullName = location.state?.profileFullName
    return typeof fullName === 'string' ? fullName.trim() : ''
  })
  const [profileNameError, setProfileNameError] = useState(false)
  const [workspace, setWorkspace] = useState('personal')
  const [navigationOpen, setNavigationOpen] = useState(false)
  const [profileSaveStatus, setProfileSaveStatus] = useState(() =>
    location.state?.onboardingSavePending
      ? {
          type: 'pending',
          message: 'Your profile is still saving in the background.',
        }
      : null
  )

  useEffect(() => {
    let successTimeoutId

    function handleProfileSaveStatus(event) {
      setProfileSaveStatus(event.detail)

      if (typeof event.detail.fullName === 'string') {
        setProfileFullName(event.detail.fullName.trim())
        setProfileNameError(false)
      } else if (event.detail.type === 'success' && user?.uid) {
        getOnboardingProfile(user.uid)
          .then((profile) => {
            const fullName = profile?.fullName
            if (typeof fullName === 'string' && fullName.trim()) {
              setProfileFullName(fullName.trim())
              setProfileNameError(false)
            }
          })
          .catch((error) => {
            console.error('Unable to reload the saved profile name.', error)
            setProfileNameError(true)
          })
      }

      if (event.detail.type === 'success') {
        successTimeoutId = window.setTimeout(
          () => setProfileSaveStatus(null),
          3000
        )
      }
    }

    window.addEventListener(
      'caiakho:onboarding-save-status',
      handleProfileSaveStatus
    )

    return () => {
      window.removeEventListener(
        'caiakho:onboarding-save-status',
        handleProfileSaveStatus
      )
      window.clearTimeout(successTimeoutId)
    }
  }, [user?.uid])

  useEffect(() => {
    if (!user?.uid || profileFullName) {
      setProfileNameError(false)
      return undefined
    }

    let isCurrent = true
    setProfileNameError(false)

    getOnboardingProfile(user.uid)
      .then((profile) => {
        if (isCurrent) {
          const fullName = profile?.fullName
          if (typeof fullName === 'string' && fullName.trim()) {
            setProfileFullName(fullName.trim())
          }
        }
      })
      .catch((error) => {
        console.error('Unable to load the saved profile name.', error)
        if (isCurrent) {
          setProfileNameError(true)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [profileFullName, user?.uid])

  const displayName = profileFullName || user?.displayName?.trim() || ''
  const authDisplayName = user?.displayName?.trim()
  const isCompanyName = authDisplayName?.toLowerCase().startsWith('caiakho')
  const greetingName = (
    profileFullName ||
    (!isCompanyName && authDisplayName) ||
    'there'
  ).split(/\s+/)[0]
  const initials = getInitials(displayName)
  const isGroup = workspace === 'groups'
  const today = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(new Date())

  const personalNavigation = [
    { label: 'Overview', icon: Home },
    { label: 'Transactions', icon: Receipt },
    { label: 'Budgets', icon: Wallet },
    { label: 'Insights', icon: ChartColumn },
  ]

  const groupNavigation = [
    { label: 'Group overview', icon: Home },
    { label: 'Shared expenses', icon: Receipt },
    { label: 'Splits & balances', icon: Wallet },
    { label: 'Members', icon: Users },
  ]

  const navigation =
    isGroup ? groupNavigation : personalNavigation

  const profileMetrics = isGroup
    ? [
        { label: 'Group balance', value: currencyFormatter.format(0), icon: Wallet },
        { label: 'Shared spend', value: currencyFormatter.format(0), icon: Receipt },
        { label: 'Members', value: '0', icon: Users },
        { label: 'Open splits', value: '0', icon: ChartColumn },
      ]
    : [
        { label: 'Income', value: currencyFormatter.format(0), icon: Wallet },
        { label: 'Expenses', value: currencyFormatter.format(0), icon: Receipt },
        { label: 'Budgets', value: '0', icon: ChartColumn },
        { label: 'Savings goals', value: '0', icon: Target },
      ]

  return (
    <div className="caiakho-dashboard">
      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <Link to="/" className="dashboard-brand" aria-label="Caiakho home">
            <img src="/logo.jpeg" alt="" />
            <span>Caiakho</span>
          </Link>

          <div className="dashboard-header-actions">
            <span className="dashboard-date">
              <CalendarDays size={15} />
              {today}
            </span>

            <WorkspaceSwitcher
              mode={workspace}
              onChange={setWorkspace}
            />

            <div className="dashboard-menu-wrap">
              <MagneticButton
                appearance="custom"
                className="dashboard-mobile-menu"
                type="button"
                aria-label={navigationOpen ? 'Close dashboard menu' : 'Open dashboard menu'}
                aria-expanded={navigationOpen}
                onClick={() => setNavigationOpen((open) => !open)}
              >
                {navigationOpen ? <X size={20} /> : <Menu size={20} />}
              </MagneticButton>

              {navigationOpen && (
                <nav className="dashboard-navigation" aria-label="Dashboard">
                  <span className="dashboard-nav-label">
                    {isGroup ? 'GROUP MANAGEMENT' : 'PERSONAL'}
                  </span>

                  {navigation.map((item, index) => {
                    const Icon = item.icon

                    return (
                      <MagneticButton
                        appearance="custom"
                        key={item.label}
                        type="button"
                        className={index === 0 ? 'active' : ''}
                        onClick={() => setNavigationOpen(false)}
                      >
                        <Icon size={17} />
                        {item.label}
                      </MagneticButton>
                    )
                  })}

                  <MagneticButton
                    appearance="custom"
                    type="button"
                    onClick={() => setNavigationOpen(false)}
                  >
                    <Settings size={17} />
                    Settings
                  </MagneticButton>
                </nav>
              )}
            </div>
          </div>
        </header>

        {profileSaveStatus && (
          <div
            className={`dashboard-save-notice ${profileSaveStatus.type}`}
            role={profileSaveStatus.type === 'error' ? 'alert' : 'status'}
          >
            {profileSaveStatus.message}
          </div>
        )}

        <section className="dashboard-content">
          {profileNameError && (
            <div className="dashboard-profile-load-error" role="alert">
              Your saved profile name could not be loaded. Showing your account name instead.
            </div>
          )}
          <div className="dashboard-hero">
            <div className="dashboard-welcome">
              <small>{isGroup ? 'YOUR GROUP SPACE' : 'YOUR MONEY SPACE'}</small>
              <h1>
                Hi, {greetingName}.
                <br />
                Check your activity <span aria-hidden="true">👋</span>
              </h1>
              <p>
                {isGroup
                  ? 'A clear view of your shared money, all in one place.'
                  : 'A calm, clear view of your money starts here.'}
              </p>
            </div>
            <img
              className="dashboard-hero-art"
              src="/images/women.gif"
              alt="Illustration of a woman saving money."
            />
          </div>

          <div className="dashboard-overview">
            <article className="dashboard-balance-card">
              <div className="dashboard-card-heading">
                <span>{isGroup ? 'GROUP BALANCE' : 'AVAILABLE BALANCE'}</span>
                <Wallet size={18} />
              </div>
              <strong>{currencyFormatter.format(0)}</strong>
              <p>
                {isGroup
                  ? 'Your shared balance will appear here.'
                  : 'Add your first transaction to get started.'}
              </p>
              <div className="dashboard-balance-track" aria-hidden="true">
                <span />
              </div>
              <div className="dashboard-balance-caption">
                <span>CAIAKHO MONEY SPACE</span>
                <span>{today.toUpperCase()}</span>
              </div>
            </article>

            <article className="dashboard-activity-card">
              <div className="dashboard-activity-heading">
                <div>
                  <small>THIS MONTH</small>
                  <h2>{isGroup ? 'Shared activity' : 'Cash flow'}</h2>
                </div>
                <span className="dashboard-empty-chip">Awaiting activity</span>
              </div>

              <div className="dashboard-chart-placeholder">
                <span className="dashboard-chart-value">
                  {currencyFormatter.format(0)}
                </span>
                <svg viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 78H360" />
                  <path className="dashboard-chart-guide" d="M0 28H360" />
                </svg>
                <div className="dashboard-chart-months">
                  <span>OCT</span>
                  <span>NOV</span>
                  <span>DEC</span>
                </div>
              </div>

              <p className="dashboard-chart-caption">
                Your trends will appear after you add transactions.
              </p>
            </article>
          </div>

          <section className="dashboard-insight-card">
            <span className="dashboard-insight-icon">
              <Sparkles size={22} />
            </span>
            <div className="dashboard-insight-copy">
              <small>{isGroup ? 'A GROUP MONEY TIP' : 'YOUR NEXT MONEY WIN'}</small>
              <h2>
                {isGroup
                  ? 'Make shared expenses feel simple.'
                  : 'Build a budget that feels like you.'}
              </h2>
              <p>
                {isGroup
                  ? 'Keep plans and spending visible to everyone in your space.'
                  : 'Start small. A little awareness can make every rupee go further.'}
              </p>
              <MagneticButton
                type="button"
                onClick={() => setNavigationOpen(true)}
              >
                Explore your space
                <span className="ref-nav__cta-indicator" aria-hidden="true" />
                <ArrowRight size={16} />
              </MagneticButton>
            </div>
          </section>
        </section>
      </main>

      <aside className="dashboard-profile-panel">
            <div className="dashboard-profile-brand">
              <img src="/logo.jpeg" alt="" />
              <span>YOUR CAIAKHO SPACE</span>
            </div>

            <div className="dashboard-profile-avatar" aria-hidden="true">
              {initials || <UserRound size={30} />}
            </div>
            {displayName && <h2>{displayName}</h2>}
            <p className="dashboard-profile-email">
              {user?.email || 'Your finances, your space.'}
            </p>

            <div className="dashboard-profile-stats">
              {profileMetrics.map((metric) => {
                const Icon = metric.icon

                return (
                  <article key={metric.label}>
                    <Icon size={16} aria-hidden="true" />
                    <strong>{metric.value}</strong>
                    <span>{metric.label}</span>
                  </article>
                )
              })}
            </div>

            <div className="dashboard-cashflow">
              <div className="dashboard-cashflow-heading">
                <Activity size={17} />
                <strong>{isGroup ? 'Shared pulse' : 'Money pulse'}</strong>
              </div>
              <svg viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 32H238" />
                <path className="dashboard-cashflow-guide" d="M2 32H238" />
              </svg>
              <p>
                {isGroup
                  ? 'Shared trends will show up as your group gets started.'
                  : 'Your cash flow will show up as you add activity.'}
              </p>
            </div>

            <div className="dashboard-profile-footer">
              <ShieldCheck size={17} />
              <span>Your money stays yours.</span>
            </div>
      </aside>
    </div>
  )
}
