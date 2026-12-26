
import {
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
  applyActionCode,
  reload,
  GoogleAuthProvider,
  RecaptchaVerifier,
  linkWithPhoneNumber,
  signOut,
} from 'firebase/auth'

import { auth, getFirebaseAuth, missingFirebaseConfig } from './firebase'

function getConfiguredAuth() {
  const configuredAuth = auth || getFirebaseAuth()

  if (!configuredAuth) {
    const detail = missingFirebaseConfig.length
      ? ` Missing: ${missingFirebaseConfig.join(', ')}.`
      : ' The Firebase Auth client could not be initialized.'

    throw new Error(
      `Firebase is not configured. Add the required VITE_FIREBASE_* values to your .env.local file.${detail}`
    )
  }

  return configuredAuth
}

const googleProvider = new GoogleAuthProvider()

googleProvider.setCustomParameters({
  prompt: 'select_account',
})

export function subscribeToAuthChanges(onUserChanged, onError) {
  return onAuthStateChanged(
    getConfiguredAuth(),
    onUserChanged,
    onError
  )
}

export function login(email, password) {
  return signInWithEmailAndPassword(
    getConfiguredAuth(),
    email,
    password
  )
}

export function signup(email, password) {
  return createUserWithEmailAndPassword(
    getConfiguredAuth(),
    email,
    password
  )
}

export function sendVerificationEmail(user, continueUrl) {
  if (!user) {
    throw new Error('No signed-in user is available for email verification.')
  }

  if (continueUrl) {
    return sendEmailVerification(user, {
      url: continueUrl,
      handleCodeInApp: false,
    })
  }

  return sendEmailVerification(user)
}

export function applyEmailVerificationCode(oobCode) {
  if (!oobCode) {
    throw new Error('Verification code is missing.')
  }

  return applyActionCode(getConfiguredAuth(), oobCode)
}

export function isGoogleAuthUser(user) {
  return Boolean(
    user?.providerData?.some((provider) => provider.providerId === 'google.com')
  )
}

export async function refreshUser(user) {
  if (!user) {
    throw new Error('No signed-in user is available to check verification.')
  }

  await reload(user)
  return user
}

export function loginWithGoogle() {
  return signInWithPopup(
    getConfiguredAuth(),
    googleProvider
  )
}

export function isNewAuthUser(credential) {
  return Boolean(getAdditionalUserInfo(credential)?.isNewUser)
}

export function resetPassword(email) {
  return sendPasswordResetEmail(
    getConfiguredAuth(),
    email
  )
}

export function createPhoneRecaptchaVerifier(containerId) {
  return new RecaptchaVerifier(
    getConfiguredAuth(),
    containerId,
    { size: 'invisible' }
  )
}

export async function requestPhoneVerificationCode(
  phoneNumber,
  recaptchaVerifier
) {
  const authInstance = getConfiguredAuth()
  const user = authInstance.currentUser

  if (!user) {
    throw new Error('Please sign in again before verifying your phone number.')
  }

  if (!recaptchaVerifier) {
    throw new Error('Phone verification requires a reCAPTCHA verifier.')
  }

  return linkWithPhoneNumber(user, phoneNumber, recaptchaVerifier)
}

export function confirmPhoneVerificationCode(confirmationResult, code) {
  return confirmationResult.confirm(code)
}

export function logout() {
  return signOut(getConfiguredAuth())
}
