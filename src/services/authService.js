
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
  reload,
  GoogleAuthProvider,
  RecaptchaVerifier,
  linkWithPhoneNumber,
  signOut,
} from 'firebase/auth'

import { auth } from './firebase'

function getConfiguredAuth() {
  if (!auth) {
    throw new Error(
      'Firebase is not configured. Add the required VITE_FIREBASE_* values to your .env.local file.'
    )
  }

  return auth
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

export function sendVerificationEmail(user) {
  if (!user) {
    throw new Error('No signed-in user is available for email verification.')
  }

  return sendEmailVerification(user)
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
