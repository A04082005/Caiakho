import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { Button, Input } from '../components/common'
import ReferenceLanding from '../components/landing/ReferenceLanding'
import { useAuth } from '../context/AuthContext'
import { getPasswordRequirementError } from '../utils/passwordValidation'

function LandingPage() {
  const [loaderPhase, setLoaderPhase] = useState('counting') // 'counting' | 'counting-done' | 'flying' | 'finished'
  const [logoInFlight, setLogoInFlight] = useState(true)
  const [heroAnimationsReady, setHeroAnimationsReady] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [flyStyles, setFlyStyles] = useState({})
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState('signup')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const loaderLogoRef = useRef(null)
  const navLogoRef = useRef(null)
  const navigate = useNavigate()
  const { login, signup } = useAuth()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLoadingProgress(100)
      setLogoInFlight(false)
      setLoaderPhase('finished')
      setHeroAnimationsReady(true)
      return undefined
    }

    const countDuration = 2100
    const startedAt = performance.now()
    let frameId
    let flightStartTimer
    let heroReadyTimer
    let finishTimer

    const startLogoFlight = () => {
      const fromEl = loaderLogoRef.current
      const toEl = navLogoRef.current

      if (fromEl && toEl) {
        const fromRect = fromEl.getBoundingClientRect()
        const toRect = toEl.getBoundingClientRect()
        const fromCenterX = fromRect.left + fromRect.width / 2
        const fromCenterY = fromRect.top + fromRect.height / 2
        const toCenterX = toRect.left + toRect.width / 2
        const toCenterY = toRect.top + toRect.height / 2

        setFlyStyles({
          '--fly-x': `${(toCenterX - fromCenterX).toFixed(2)}px`,
          '--fly-y': `${(toCenterY - fromCenterY).toFixed(2)}px`,
          '--fly-scale': (toRect.width / fromRect.width).toFixed(4),
        })
      }

      setLoaderPhase('flying')

      // Wait until the logo has fully settled in the navbar before revealing the landing page
      heroReadyTimer = window.setTimeout(() => {
        setLogoInFlight(false)
        setHeroAnimationsReady(true)
      }, 780)

      finishTimer = window.setTimeout(() => {
        setLoaderPhase('finished')
      }, 820)
    }

    const animateLoading = (currentTime) => {
      const elapsed = currentTime - startedAt
      const linear = Math.max(0, Math.min(elapsed / countDuration, 1))
      // Crisp ease-out progression (feels responsive and unhurried)
      const eased = 1 - Math.pow(1 - linear, 2.0)
      const progress = Math.min(100, Math.round(eased * 100))

      setLoadingProgress(progress)

      if (linear < 1) {
        frameId = requestAnimationFrame(animateLoading)
      } else {
        setLoadingProgress(100)
        setLoaderPhase('counting-done')
        flightStartTimer = window.setTimeout(startLogoFlight, 340)
      }
    }

    frameId = requestAnimationFrame(animateLoading)

    return () => {
      cancelAnimationFrame(frameId)
      window.clearTimeout(flightStartTimer)
      window.clearTimeout(heroReadyTimer)
      window.clearTimeout(finishTimer)
    }
  }, [])

  const openAuth = (mode) => {
  navigate(mode === 'signup' ? '/signup' : '/login')
}

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (authMode === 'signup') {
      const passwordError = getPasswordRequirementError(password)
      if (passwordError) {
        setMessage(passwordError)
        return
      }
    }

    setAuthLoading(true)
    try {
      await (authMode === 'signup' ? signup(email, password) : login(email, password))
      navigate('/dashboard')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Authentication failed.')
    } finally {
      setAuthLoading(false)
    }
  }

  const loaderFinished = loaderPhase === 'finished'

  return (
    <main className="landing">
      {!loaderFinished && (
        <div
          className={`entry-loader entry-loader--${loaderPhase}`}
          style={flyStyles}
          aria-label="Loading Caiakho"
        >
          <div className="entry-loader__backdrop" aria-hidden="true" />
          <div className="entry-loader__nav-hint" aria-hidden="true">
            <div className="entry-loader__nav-hint-pill" />
          </div>
          <div className="entry-loader__stage">
            <div className="entry-loader__logo-wrap" ref={loaderLogoRef}>
              <div
                className="entry-loader__logo-tile entry-loader__logo-tile--trail-2"
                aria-hidden="true"
              >
                <img src="/logo.jpeg" alt="" />
              </div>
              <div
                className="entry-loader__logo-tile entry-loader__logo-tile--trail-1"
                aria-hidden="true"
              >
                <img src="/logo.jpeg" alt="" />
              </div>
              <div className="entry-loader__logo-tile entry-loader__logo-tile--main">
                <img src="/logo.jpeg" alt="Caiakho" />
              </div>
            </div>
            <span className="entry-loader__counter" aria-live="polite">
              {loadingProgress}
            </span>
          </div>
        </div>
      )}

      <ReferenceLanding
        animationsReady={heroAnimationsReady}
        logoInFlight={logoInFlight}
        navLogoRef={navLogoRef}
        onLogin={() => openAuth('signin')}
        onSignup={() => openAuth('signup')}
      />

      {authOpen && (
        <div
          className="auth-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAuthOpen(false)
          }}
        >
          <section
            className="auth-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
          >
            <button
              className="modal-close"
              onClick={() => setAuthOpen(false)}
              aria-label="Close"
            >
              <X aria-hidden="true" />
            </button>
            <div className="modal-brand">
              <img src="/logo.jpeg" alt="" />
            </div>
            <h2 id="auth-title">
              {authMode === 'signup'
                ? 'Your money journey starts here.'
                : 'Welcome back.'}
            </h2>
            <p className="modal-description">
              {authMode === 'signup'
                ? 'Create your Caiakho account and make money feel simpler.'
                : 'Sign in and get back to your financial space.'}
            </p>

            <form className="auth-form" onSubmit={handleAuthSubmit}>
              <Input
                autoComplete="email"
                label="Email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
              <Input
                autoComplete={
                  authMode === 'signup' ? 'new-password' : 'current-password'
                }
                label="Password"
                minLength={authMode === 'signup' ? 8 : undefined}
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
              {authMode === 'signup' && (
                <p className="password-requirements">
                  At least 8 characters, including one number and one special character.
                </p>
              )}
              <Button className="auth-submit" loading={authLoading} type="submit">
                {authMode === 'signup' ? 'Create account' : 'Sign in'}
              </Button>
            </form>

            {message && (
              <p className="auth-message" role="alert">
                {message}
              </p>
            )}

            <div className="auth-switch">
              {authMode === 'signup'
                ? 'Already have an account?'
                : "Don't have an account?"}
              <button
                onClick={() => {
                  setAuthMode(authMode === 'signup' ? 'signin' : 'signup')
                  setMessage('')
                }}
              >
                {authMode === 'signup' ? 'Sign in' : 'Create account'}
              </button>
            </div>
            <p className="auth-terms">
              By continuing, you agree to Caiakho's terms and privacy policy.
            </p>
          </section>
        </div>
      )}
    </main>
  )
}

export default LandingPage
