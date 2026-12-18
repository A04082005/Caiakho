
import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LoaderCircle,
  Check,
} from 'lucide-react'

import MagneticButton from '../../components/common/MagneticButton'
import { useAuth } from '../../context/AuthContext'
import { getPasswordRequirementError } from '../../utils/passwordValidation'

function getFirebaseError(error) {
  switch (error?.code) {
    case 'auth/email-already-in-use':
      return 'This email already has an account. Please sign in.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/weak-password':
      return 'Password must be at least 8 characters and include a number and a special character.'
    case 'auth/invalid-credential':
      return 'Email or password is incorrect.'
    case 'auth/user-disabled':
      return 'This account has been disabled.'
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was cancelled.'
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google popup.'
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.'
    default:
      return error?.message || 'Something went wrong. Please try again.'
  }
}

export default function AuthPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const isSignup = location.pathname === '/signup'

  const {
    login,
    signup,
    loginWithGoogle,
    resetPassword,
    sendVerificationEmail,
    refreshUser,
  } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [verificationUser, setVerificationUser] = useState(null)
  const [verificationPending, setVerificationPending] = useState(false)
  const [verificationDestination, setVerificationDestination] =
    useState('/onboarding')
  const [verificationSuccess, setVerificationSuccess] = useState(false)

  useEffect(() => {
    if (!verificationSuccess) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      navigate(verificationDestination, { replace: true })
    }, 1400)

    return () => window.clearTimeout(timeoutId)
  }, [navigate, verificationDestination, verificationSuccess])

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (isSignup) {
      const passwordError = getPasswordRequirementError(password)
      if (passwordError) {
        setError(passwordError)
        return
      }
    }

    setBusy(true)

    try {
      if (isSignup) {
        const credential = await signup(email.trim(), password)
        setVerificationUser(credential.user)
        setVerificationDestination('/onboarding')
        setVerificationPending(true)

        try {
          await sendVerificationEmail(credential.user)
          setSuccess(`Verification email sent to ${credential.user.email}.`)
        } catch (verificationError) {
          setError(
            `Your account was created, but we couldn't send the verification email. ${getFirebaseError(verificationError)}`
          )
        }
      } else {
        const credential = await login(email.trim(), password)

        if (!credential.user.emailVerified) {
          setVerificationUser(credential.user)
          setVerificationDestination('/dashboard')
          setVerificationPending(true)
          setSuccess('Verify your email before continuing. You can resend the verification link below.')
          return
        }

        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setError(getFirebaseError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleGoogle() {
    setError('')
    setSuccess('')
    setBusy(true)

    try {
      await loginWithGoogle()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(getFirebaseError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleForgotPassword() {
    setError('')
    setSuccess('')

    if (!email.trim()) {
      setError('Enter your email first to reset your password.')
      return
    }

    setBusy(true)

    try {
      await resetPassword(email.trim())
      setSuccess('Password reset email sent. Check your inbox.')
    } catch (err) {
      setError(getFirebaseError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleResendVerification() {
    if (!verificationUser) {
      setError('Sign in or create your account before requesting verification.')
      return
    }

    setError('')
    setSuccess('')
    setBusy(true)

    try {
      await sendVerificationEmail(verificationUser)
      setSuccess(`Verification email sent to ${verificationUser.email}.`)
    } catch (err) {
      setError(getFirebaseError(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleCheckVerification() {
    if (!verificationUser) {
      setError('Sign in or create your account before checking verification.')
      return
    }

    setError('')
    setSuccess('')
    setBusy(true)

    try {
      const refreshedUser = await refreshUser(verificationUser)

      if (!refreshedUser.emailVerified) {
        setError('Your email is not verified yet. Open the link in your inbox, then try again.')
        return
      }

      setVerificationPending(false)
      setVerificationSuccess(true)
    } catch (err) {
      setError(getFirebaseError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-header">
        <Link to="/" className="auth-logo">
          <img src="/logo.jpeg" alt="" />
          Caiakho
        </Link>

        <Link to="/" className="auth-back">
          <ArrowLeft size={16} />
          Back home
        </Link>
      </header>

      <section className="auth-content">
        <div className="auth-intro">
          <span className="auth-kicker">
            YOUR MONEY. YOUR SPACE.
          </span>

          <h1>
            {isSignup
              ? 'A better way to manage money starts here.'
              : 'Welcome back to your money space.'}
          </h1>

          <p>
            {isSignup
              ? 'Create your account and bring clarity to your everyday finances.'
              : 'Sign in and pick up where you left off.'}
          </p>
        </div>

        <div className="auth-form-card">
          <h2>
            {isSignup ? 'Create account' : 'Sign in'}
          </h2>

          <p className="auth-card-subtitle">
            {isSignup
              ? 'Enter your details to get started.'
              : 'Enter your account details below.'}
          </p>

          <button
            type="button"
            className="auth-google-btn"
            onClick={handleGoogle}
            disabled={busy}
          >
            <span className="google-letter">G</span>
            Continue with Google
          </button>

          <div className="auth-divider">
            <span />
            <small>OR CONTINUE WITH EMAIL</small>
            <span />
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="auth-email">Email address</label>

            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="auth-password">Password</label>

            <div className="password-field">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={
                  isSignup
                    ? 'new-password'
                    : 'current-password'
                }
                placeholder={
                  isSignup
                    ? 'At least 8 characters, a number, and a symbol'
                    : 'Enter your password'
                }
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={isSignup ? 8 : undefined}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>

            {isSignup && (
              <p className="password-requirements">
                At least 8 characters, including one number and one special character.
              </p>
            )}

            {!isSignup && (
              <button
                type="button"
                className="forgot-password"
                onClick={handleForgotPassword}
                disabled={busy}
              >
                Forgot password?
              </button>
            )}

            {error && (
              <div className="auth-alert error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="auth-alert success" role="status">
                {success}
              </div>
            )}

            <MagneticButton
              type="submit"
              className="auth-submit"
              disabled={busy || (isSignup && verificationPending)}
            >
              {busy ? (
                <>
                  <LoaderCircle className="auth-spinner" size={18} />
                  Please wait...
                </>
              ) : (
                <>
                  {isSignup
                    ? 'Create your account'
                    : 'Sign in to Caiakho'}
                </>
              )}
              <span className="ref-nav__cta-indicator" aria-hidden="true" />
            </MagneticButton>
          </form>

          {verificationPending && (
            <section className="auth-verification-panel" aria-live="polite">
              <h3>Verify your email</h3>
              <p>
                Open the verification link sent to{' '}
                <strong>{verificationUser?.email || email}</strong>. After
                verifying, return here and continue.
              </p>

              <MagneticButton
                type="button"
                className="auth-submit"
                onClick={handleCheckVerification}
                disabled={busy}
              >
                {busy ? (
                  <>
                    <LoaderCircle className="auth-spinner" size={18} />
                    Checking...
                  </>
                ) : (
                  "I've verified my email"
                )}
                <span className="ref-nav__cta-indicator" aria-hidden="true" />
              </MagneticButton>

              <button
                type="button"
                className="auth-verification-resend"
                onClick={handleResendVerification}
                disabled={busy}
              >
                Resend verification email
              </button>
            </section>
          )}

          <p className="auth-switch">
            {isSignup
              ? 'Already have an account?'
              : "Don't have an account?"}

            <Link to={isSignup ? '/login' : '/signup'}>
              {isSignup ? 'Sign in' : 'Create account'}
            </Link>
          </p>

          <p className="auth-legal">
            Your financial journey deserves privacy and care.
          </p>
        </div>
      </section>

      {verificationSuccess && (
        <div className="auth-verification-success-overlay">
          <div
            className="auth-verification-success"
            role="status"
            aria-live="polite"
          >
            <span className="auth-verification-success-icon">
              <Check size={22} />
            </span>
            <h2>Email verified</h2>
            <p>
              {verificationDestination === '/onboarding'
                ? 'Taking you to onboarding...'
                : 'Taking you to your account...'}
            </p>
          </div>
        </div>
      )}
    </main>
  )
}
