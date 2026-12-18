import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { Button, Input } from '../components/common'
import ReferenceLanding from '../components/landing/ReferenceLanding'
import { useAuth } from '../context/AuthContext'
import { getPasswordRequirementError } from '../utils/passwordValidation'

function LandingPage() {
  const [loaderFinished, setLoaderFinished] = useState(false)
  const [heroAnimationsReady, setHeroAnimationsReady] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [wavePosition, setWavePosition] = useState(260)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState('signup')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const navigate = useNavigate()
  const { login, signup } = useAuth()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLoadingProgress(100)
      setWavePosition(0)
      setLoaderFinished(true)
      setHeroAnimationsReady(true)
      return undefined
    }

    const duration = 4000
    const startedAt = performance.now()
    let frameId
    let finishTimer
    let heroTimer

    const animateLoading = (currentTime) => {
      const elapsed = currentTime - startedAt
      const progress = Math.max(
        0,
        Math.min(Math.floor((elapsed / duration) * 100), 100)
      )

      setLoadingProgress(progress)
      setWavePosition(260 - (progress / 100) * 260)

      if (progress < 100) {
        frameId = requestAnimationFrame(animateLoading)
      } else {
        finishTimer = window.setTimeout(() => {
          setLoaderFinished(true)
          heroTimer = window.setTimeout(() => setHeroAnimationsReady(true), 450)
        }, 300)
      }
    }

    frameId = requestAnimationFrame(animateLoading)

    return () => {
      cancelAnimationFrame(frameId)
      window.clearTimeout(finishTimer)
      window.clearTimeout(heroTimer)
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

  return (
    <main className="landing">
      <div
        className={`entry-loader${loaderFinished ? ' entry-loader--finished' : ''}`}
        aria-label="Loading Caiakho"
        aria-hidden={loaderFinished}
      >
        <div className="entry-loader__brand">
          <svg
            className="entry-loader__svg"
            viewBox="0 0 1100 260"
            role="img"
            aria-label="Caiakho"
          >
            <defs>
              <clipPath id="caiakhoTextClip">
                <text x="550" y="195" textAnchor="middle" className="entry-loader__text">
                  Caiakho
                </text>
              </clipPath>
              <clipPath id="caiakhoWaveClip">
                <path
                  className="entry-loader__wave"
                  d={`M0 ${wavePosition}
                     Q130 ${wavePosition - 45} 260 ${wavePosition}
                     T520 ${wavePosition}
                     T780 ${wavePosition}
                     T1100 ${wavePosition}
                     L1100 260
                     L0 260 Z`}
                />
              </clipPath>
            </defs>
            <text className="entry-loader__text entry-loader__text--base" x="550" y="195" textAnchor="middle">
              Caiakho
            </text>
            <g clipPath="url(#caiakhoTextClip)">
              <g clipPath="url(#caiakhoWaveClip)">
                <rect
                  x="0"
                  y={wavePosition}
                  width="1100"
                  height={260 - wavePosition}
                  fill="#A3E635"
                />
              </g>
            </g>
          </svg>
          <div className="entry-loader__percentage">
            loading... <span>{loadingProgress}</span> %
          </div>
        </div>
        <div className="entry-loader__tab" aria-hidden="true">
          <span>C.</span>
          <span>Caiakho</span>
        </div>
      </div>

      <ReferenceLanding
        animationsReady={heroAnimationsReady}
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
