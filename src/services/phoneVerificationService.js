
import {
  RecaptchaVerifier,
  linkWithPhoneNumber,
} from 'firebase/auth'

import { auth } from './firebase'

let recaptchaVerifier = null

export function createPhoneRecaptcha() {
  if (!auth) {
    throw new Error('Firebase Authentication is not configured.')
  }

  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(
      auth,
      'recaptcha-container',
      {
        size: 'invisible',
      }
    )
  }

  return recaptchaVerifier
}

export async function sendPhoneOTP(phoneNumber) {
  const currentUser = auth?.currentUser

  if (!currentUser) {
    throw new Error(
      'Please sign in before verifying your phone number.'
    )
  }

  const verifier = createPhoneRecaptcha()

  await verifier.render()

  return linkWithPhoneNumber(
    currentUser,
    phoneNumber,
    verifier
  )
}

export function resetPhoneRecaptcha() {
  if (recaptchaVerifier) {
    recaptchaVerifier.clear()
    recaptchaVerifier = null
  }
}
