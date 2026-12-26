
import { useEffect, useRef, useState } from 'react'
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
import {
  applyEmailVerificationCode,
  isGoogleAuthUser,
  isNewAuthUser,
} from '../../services/authService'
import {
  confirmEmailVerification,
  getOnboardingProfile,
  setEmailVerificationPending,
} from '../../services/profileService'
import { getPasswordRequirementError } from '../../utils/passwordValidation'

const PROFILE_FETCH_TIMEOUT_MS = 1800

function withTimeout(promise, ms) {
  let timeoutId
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = window.setTimeout(() => {
      reject(new Error('Request timed out.'))
    }, ms)
  })

  return Promise.race([promise, timeoutPromise]).finally(() => {
    window.clearTimeout(timeoutId)
  })
}

function createVerificationToken() {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return window.crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function buildVerificationContinueUrl(uid, token) {
  return `${window.location.origin}/login?verifyEmail=1&uid=${encodeURIComponent(uid)}&token=${encodeURIComponent(token)}`
}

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
    case 'auth/network-request-failed':
      return 'Could not reach Firebase Authentication. Check your internet connection and any VPN, proxy, firewall, or browser extension that may block Google services, then try again.'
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
    user: authUser,
    loading: authLoading,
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
  const [googleBusy, setGoogleBusy] = useState(false)
  const googleHandledRef = useRef(false)
  const googleInFlightRef = useRef(false)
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
    }, 350)

    return () => window.clearTimeout(timeoutId)
  }, [navigate, verificationDestination, verificationSuccess])

  useEffect(() => {
    if (authLoading) {
      return
    }

    const params = new URLSearchParams(location.search)
    const mode = params.get('mode')
    const oobCode = params.get('oobCode')
    const verifyEmailParam = params.get('verifyEmail')
    const uidParam = params.get('uid')
    const tokenParam = params.get('token')

    if (!oobCode && verifyEmailParam !== '1') {
      return
    }

    let cancelled = false

    async function completeVerificationFromLink() {
      setError('')
      setSuccess('')
      setBusy(true)

      try {
        if (mode === 'verifyEmail' && oobCode) {
          await applyEmailVerificationCode(oobCode)

          if (authUser) {
            await confirmEmailVerification(authUser.uid)
            const profile = await getOnboardingProfile(authUser.uid)
            if (!cancelled) {
              setVerificationDestination(
                profile?.onboardingComplete ? '/dashboard' : '/onboarding'
              )
              setVerificationPending(false)
              setVerificationSuccess(true)
            }
          } else if (!cancelled) {
            setSuccess('Your email has been verified. Please sign in to continue.')
          }
          return
        }

        if (verifyEmailParam === '1' && uidParam && tokenParam) {
          if (authUser && authUser.uid !== uidParam) {
            if (!cancelled) {
              setError('Please sign in with the account you are verifying.')
            }
            return
          }

          const profile = await withTimeout(
            getOnboardingProfile(uidParam),
            PROFILE_FETCH_TIMEOUT_MS
          )

          if (!profile || profile.emailVerificationToken !== tokenParam) {
            if (!cancelled) {
              setError('This verification link is invalid or has expired. Please request a new one.')
            }
            return
          }

          confirmEmailVerification(uidParam).catch((persistError) => {
            console.warn('Unable to update email verification timestamp.', persistError)
          })

          if (!cancelled) {
            setVerificationDestination(
              profile.onboardingComplete ? '/dashboard' : '/onboarding'
            )
            setVerificationPending(false)
            setVerificationSuccess(true)
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(getFirebaseError(err))
        }
      } finally {
        if (!cancelled) {
          setBusy(false)
          window.history.replaceState({}, '', location.pathname)
        }
      }
    }

    completeVerificationFromLink()

    return () => {
      cancelled = true
    }
  }, [authLoading, authUser, location.pathname, location.search])

  async function resolvePostAuthDestination(credential, existingProfile) {
    if (isNewAuthUser(credential)) {
      return '/onboarding'
    }

    if (existingProfile) {
      return existingProfile.onboardingComplete ? '/dashboard' : '/onboarding'
    }

    try {
      const profile = await getOnboardingProfile(credential.user.uid)
      return profile?.onboardingComplete ? '/dashboard' : '/onboarding'
    } catch {
      return '/dashboard'
    }
  }

  async function startEmailVerification(targetUser, destination) {
    const token = createVerificationToken()
    setVerificationUser(targetUser)
    setVerificationDestination(destination)
    setVerificationPending(true)
    setSuccess(`Sending verification email to ${targetUser.email}...`)

    // Persist verification state in the background so Firestore latency never delays the UI
    setEmailVerificationPending(targetUser.uid, targetUser.email, token).catch(
      (persistError) => {
        console.warn('Unable to persist pending verification state.', persistError)
      }
    )

    await sendVerificationEmail(
      targetUser,
      buildVerificationContinueUrl(targetUser.uid, token)
    )
    setSuccess(`Verification email sent to ${targetUser.email}.`)
  }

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
          await startEmailVerification(credential.user, '/onboarding')
        } catch (verificationError) {
          setError(
            `Your account was created, but we couldn't send the verification email. ${getFirebaseError(verificationError)}`
          )
        }
      } else {
        const credential = await login(email.trim(), password)
        let profile = null
        try {
          profile = await getOnboardingProfile(credential.user.uid)
        } catch {
          profile = null
        }

        const destination = await resolvePostAuthDestination(credential, profile)

        if (!credential.user.emailVerified || profile?.emailVerificationRequired) {
          setVerificationUser(credential.user)
          setVerificationDestination(destination)
          setVerificationPending(true)
          setSuccess('Verify your email before continuing. You can resend the verification link below.')
          return
        }

        navigate(destination, { replace: true })
      }
    } catch (err) {
      setError(getFirebaseError(err))
    } finally {
      setBusy(false)
    }
  }

  function isRecentlyCreatedUser(targetUser) {
    const createdAt = Date.parse(targetUser?.metadata?.creationTime || '')
    const lastSignInAt = Date.parse(targetUser?.metadata?.lastSignInTime || '')
    if (Number.isNaN(createdAt) || Number.isNaN(lastSignInAt)) {
      return false
    }
    return Math.abs(lastSignInAt - createdAt) < 15000
  }

  async function handleAuthenticatedGoogleUser(targetUser, explicitIsNewUser) {
    if (!targetUser || googleHandledRef.current) {
      return
    }

    googleHandledRef.current = true
    googleInFlightRef.current = false
    setGoogleBusy(false)
    setBusy(false)

    const isNewUser =
      typeof explicitIsNewUser === 'boolean'
        ? explicitIsNewUser
        : isRecentlyCreatedUser(targetUser)

    if (isNewUser) {
      // Show verification panel immediately and send email without blocking UI
      const token = createVerificationToken()
      setVerificationUser(targetUser)
      setVerificationDestination('/onboarding')
      setVerificationPending(true)
      setSuccess(`Sending verification email to ${targetUser.email}...`)

      setEmailVerificationPending(targetUser.uid, targetUser.email, token).catch(
        (persistError) => {
          console.warn('Unable to persist pending verification state.', persistError)
        }
      )

      sendVerificationEmail(
        targetUser,
        buildVerificationContinueUrl(targetUser.uid, token)
      )
        .then(() => {
          setSuccess(`Verification email sent to ${targetUser.email}.`)
        })
        .catch((verificationError) => {
          setError(
            `Your account was created, but we couldn't send the verification email. ${getFirebaseError(verificationError)}`
          )
        })
      return
    }

    let profile = null
    try {
      profile = await withTimeout(
        getOnboardingProfile(targetUser.uid),
        PROFILE_FETCH_TIMEOUT_MS
      )
    } catch {
      profile = null
    }

    const destination = profile?.onboardingComplete ? '/dashboard' : '/onboarding'
    const needsVerification =
      !targetUser.emailVerified || profile?.emailVerificationRequired === true

    if (needsVerification) {
      if (!profile?.emailVerificationToken) {
        startEmailVerification(targetUser, destination).catch((verificationError) => {
          setError(
            `We couldn't send the verification email. ${getFirebaseError(verificationError)}`
          )
        })
      } else {
        setVerificationUser(targetUser)
        setVerificationDestination(destination)
        setVerificationPending(true)
        setSuccess(
          'Verify your Google email before continuing. Open the link we sent and click Continue, or resend it below.'
        )
      }
      return
    }

    navigate(destination, { replace: true })
  }

  // React immediately when onAuthStateChanged fires for Google sign-in,
  // even if the popup promise is still cleaning up in Edge/Chrome.
  useEffect(() => {
    if (!googleInFlightRef.current || !authUser || googleHandledRef.current) {
      return
    }

    handleAuthenticatedGoogleUser(authUser)
  }, [authUser])

  async function handleGoogle() {
    setError('')
    setSuccess('')
    googleHandledRef.current = false
    googleInFlightRef.current = true
    setGoogleBusy(true)

    try {
      const credential = await loginWithGoogle()
      const isNewUser = isNewAuthUser(credential)
      await handleAuthenticatedGoogleUser(credential.user, isNewUser)
    } catch (err) {
      googleInFlightRef.current = false
      if (!googleHandledRef.current) {
        setError(getFirebaseError(err))
      }
    } finally {
      googleInFlightRef.current = false
      setGoogleBusy(false)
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
      await startEmailVerification(verificationUser, verificationDestination)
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
      const [refreshedUser, profile] = await Promise.all([
        refreshUser(verificationUser),
        withTimeout(
          getOnboardingProfile(verificationUser.uid),
          PROFILE_FETCH_TIMEOUT_MS
        ).catch(() => null),
      ])

      const isGoogle = isGoogleAuthUser(refreshedUser)
      const verified = isGoogle
        ? profile?.emailVerified === true &&
          profile?.emailVerificationRequired !== true
        : Boolean(refreshedUser.emailVerified)

      if (!verified) {
        setError(
          isGoogle
            ? 'Your email is not verified yet. Open the link in your inbox and click Continue on the verification page, then try again.'
            : 'Your email is not verified yet. Open the link in your inbox, then try again.'
        )
        return
      }

      if (!isGoogle && profile?.emailVerificationRequired !== false) {
        confirmEmailVerification(refreshedUser.uid).catch((persistError) => {
          console.warn('Unable to update email verification timestamp.', persistError)
        })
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
            disabled={busy || googleBusy || verificationPending}
          >
            {googleBusy ? (
              <>
                <LoaderCircle className="auth-spinner" size={18} />
                Signing in with Google...
              </>
            ) : (
              <>
                <span className="google-letter">G</span>
                Continue with Google
              </>
            )}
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
              disabled={busy || verificationPending}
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
                <strong>{verificationUser?.email || email}</strong>
                {isGoogleAuthUser(verificationUser)
                  ? ' and click Continue on the verification page to finish verifying your account.'
                  : '. After verifying, return here and continue.'}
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
