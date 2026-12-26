
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  ChartColumn,
  Clock3,
  Home,
  Menu,
  Receipt,
  Settings,
  Sparkles,
  Target,
  UserRound,
  Users,
  Wallet,
  X,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import WorkspaceSwitcher from '../../components/dashboard/WorkspaceSwitcher'
import FeatureHub from '../../components/dashboard/FeatureHub'
import AIChatWidget from '../../components/dashboard/AIChatWidget'
import MagneticButton from '../../components/common/MagneticButton'
import { getOnboardingProfile } from '../../services/profileService'
import './dashboard.css'
import TransactionManager from '../../components/dashboard/TransactionManager'
import BudgetManager from '../../components/dashboard/BudgetManager'
import SavingsGoalManager from '../../components/dashboard/SavingsGoalManager'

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
  const navigate = useNavigate()
  const { user } = useAuth()
  const [profileFullName, setProfileFullName] = useState(() => {
    const fullName = location.state?.profileFullName
    return typeof fullName === 'string' ? fullName.trim() : ''
  })
  const [profileNameError, setProfileNameError] = useState(false)
  const [workspace, setWorkspace] = useState('personal')
  const [activeCategory, setActiveCategory] = useState('all')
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

  const handleWorkspaceChange = (nextWorkspace) => {
    setWorkspace(nextWorkspace)
    setActiveCategory('all')
  }

  const handleNavSelect = (categoryId) => {
    setNavigationOpen(false)
    if (categoryId === 'overview') {
      setActiveCategory('all')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setActiveCategory(categoryId)
    document
      .getElementById('feature-hub')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const personalNavigation = [
    { label: 'Overview', icon: Home, categoryId: 'overview' },
    { label: 'Expense Management', icon: Receipt, categoryId: 'expense-management' },
    { label: 'AI-Based Features', icon: Sparkles, categoryId: 'ai-features' },
    { label: 'Smart Features', icon: ChartColumn, categoryId: 'smart-features' },
  ]

  const groupNavigation = [
    { label: 'Group overview', icon: Home, categoryId: 'overview' },
    { label: 'Group Expense Management', icon: Receipt, categoryId: 'group-expense-management' },
    { label: 'AI Group Assistance', icon: Sparkles, categoryId: 'ai-group-assistance' },
    { label: 'Smart Group Features', icon: Users, categoryId: 'smart-group-features' },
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
      <nav className="dashboard-side-rail" aria-label="Quick dashboard navigation">
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = item.categoryId === 'overview'
            ? activeCategory === 'all'
            : activeCategory === item.categoryId
          return (
            <button
              type="button"
              key={item.categoryId}
              className={isActive ? 'active' : ''}
              aria-label={item.label}
              title={item.label}
              onClick={() => handleNavSelect(item.categoryId)}
            >
              <Icon size={18} />
            </button>
          )
        })}
        <button
          type="button"
          className="dashboard-rail-history"
          aria-label="Open assistant history"
          title="Assistant history"
          onClick={() => navigate('/dashboard/history')}
        >
          <Clock3 size={18} />
        </button>
        <span className="dashboard-rail-spacer" />
        <span className="dashboard-rail-avatar" aria-label={displayName || 'Your account'}>
          {initials || <UserRound size={17} />}
        </span>
      </nav>
      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            type="button"
            className="dashboard-brand"
            aria-label="Return to dashboard overview"
            onClick={() => handleNavSelect('overview')}
          >
            <img src="/logo.jpeg" alt="" />
            <span>Caiakho</span>
          </button>

          <nav className="dashboard-primary-nav" aria-label="Workspace sections">
            {navigation.map((item) => {
              const isActive = item.categoryId === 'overview'
                ? activeCategory === 'all'
                : activeCategory === item.categoryId
              return (
                <button
                  type="button"
                  key={item.categoryId}
                  className={isActive ? 'active' : ''}
                  onClick={() => handleNavSelect(item.categoryId)}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>

          <div className="dashboard-header-actions">
            <span className="dashboard-date">
              <CalendarDays size={15} />
              {today}
            </span>

            <WorkspaceSwitcher
              mode={workspace}
              onChange={handleWorkspaceChange}
            />

            <div className="dashboard-user-pill" title={user?.email || displayName}>
              <span className="dashboard-user-avatar">{initials || <UserRound size={15} />}</span>
              <span className="dashboard-user-copy">
                <strong>{displayName || greetingName}</strong>
                <small>{user?.email || 'Your Caiakho space'}</small>
              </span>
            </div>

            <div className="dashboard-menu-wrap">
              <MagneticButton
                appearance="custom"
                motion={false}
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

                  {navigation.map((item) => {
                    const Icon = item.icon
                    const isActive =
                      item.categoryId === 'overview'
                        ? activeCategory === 'all'
                        : activeCategory === item.categoryId

                    return (
                      <MagneticButton
                        appearance="custom"
                        motion={false}
                        key={item.label}
                        type="button"
                        className={isActive ? 'active' : ''}
                        onClick={() => handleNavSelect(item.categoryId)}
                      >
                        <Icon size={17} />
                        {item.label}
                      </MagneticButton>
                    )
                  })}

                  <MagneticButton
                    appearance="custom"
                    motion={false}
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
              <h1>Good morning, {greetingName}</h1>
              <p>{isGroup ? 'Stay on top of shared spending and plans.' : 'Stay on top of your money and track what matters.'}</p>
            </div>
          </div>

          <div className="dashboard-overview">
            <article className="dashboard-balance-card">
              <div className="dashboard-card-heading">
                <span>{isGroup ? 'GROUP BALANCE' : 'TOTAL BALANCE'}</span>
                <Wallet size={18} />
              </div>
              <strong>{currencyFormatter.format(0)}</strong>
              <p>{isGroup ? 'Your shared balance' : 'Your available money'}</p>
              <button
                type="button"
                className="dashboard-balance-action"
                onClick={() => handleNavSelect(isGroup ? 'group-expense-management' : 'expense-management')}
              >
                {isGroup ? 'Add shared expense' : 'Add transaction'}
                <span className="dashboard-cta-indicator" aria-hidden="true" />
              </button>
              <div className="dashboard-balance-track" aria-hidden="true"><span /></div>
              <div className="dashboard-balance-caption">
                <span>CAIAKHO MONEY SPACE</span><span>{today.toUpperCase()}</span>
              </div>
            </article>

            <section className="dashboard-metric-grid" aria-label="Money summary">
              {profileMetrics.map((metric) => {
                const Icon = metric.icon
                return (
                  <article className="dashboard-metric-card" key={metric.label}>
                    <div className="dashboard-metric-heading">
                      <span>{metric.label}</span><Icon size={15} aria-hidden="true" />
                    </div>
                    <strong>{metric.value}</strong>
                    <small>{isGroup ? 'Shared space' : 'This month'}</small>
                  </article>
                )
              })}
            </section>

            <article className="dashboard-activity-card">
              <div className="dashboard-activity-heading">
                <div><small>THIS MONTH</small><h2>{isGroup ? 'Shared activity' : 'Total income'}</h2></div>
                <span className="dashboard-empty-chip">Awaiting activity</span>
              </div>
              <div className="dashboard-chart-placeholder">
                <span className="dashboard-chart-value">{currencyFormatter.format(0)}</span>
                <svg viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 78H360" /><path className="dashboard-chart-guide" d="M0 28H360" />
                </svg>
                <div className="dashboard-chart-months"><span>OCT</span><span>NOV</span><span>DEC</span></div>
              </div>
              <p className="dashboard-chart-caption">Your trends will appear after you add transactions.</p>
            </article>
          </div>

          <div className="dashboard-lower-grid" id="dashboard-latest">
            <section className="dashboard-limit-card">
              <div className="dashboard-activity-heading">
                <div><small>MONTHLY PLAN</small><h2>{isGroup ? 'Shared spending limit' : 'Monthly spending limit'}</h2></div>
                <span className="dashboard-empty-chip">Ready to set</span>
              </div>
              <div className="dashboard-limit-track"><span /></div>
              <div className="dashboard-limit-values">
                <strong>{currencyFormatter.format(0)} spent</strong><span>Set a limit to track progress</span>
              </div>
            </section>
            <section className="dashboard-recent-card">
              <div className="dashboard-activity-heading">
                <div><small>YOUR MONEY, IN MOTION</small><h2>Recent activity</h2></div>
                <button type="button" onClick={() => handleNavSelect(isGroup ? 'group-expense-management' : 'expense-management')}>View all <ArrowRight size={14} /></button>
              </div>
              <p className="dashboard-recent-empty">Your latest transactions will show here.</p>
            </section>
          </div>

          <section className="dashboard-insight-card">
            <span className="dashboard-insight-icon"><Sparkles size={20} /></span>
            <div className="dashboard-insight-copy">
              <small>{isGroup ? 'A GROUP MONEY TIP' : 'YOUR NEXT MONEY WIN'}</small>
              <h2>{isGroup ? 'Make shared expenses feel simple.' : 'Build a budget that feels like you.'}</h2>
              <p>{isGroup ? 'Keep plans and spending visible to everyone in your space.' : 'Start small. A little awareness can make every rupee go further.'}</p>
            </div>
            <MagneticButton appearance="custom" motion={false} type="button" onClick={() => handleNavSelect('all')}>
              Explore tools <span className="dashboard-cta-indicator" aria-hidden="true" />
            </MagneticButton>
          </section>

          {workspace === 'personal' &&
            activeCategory === 'expense-management' && (
              <>
                <TransactionManager />
                <BudgetManager />
              </>
            )}

          {workspace === 'personal' &&
            activeCategory === 'smart-features' && (
              <SavingsGoalManager />
            )}

          <FeatureHub
            workspace={workspace}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        </section>
      </main>
      <AIChatWidget />
    </div>
  )
}
