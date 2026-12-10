import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth } from './firebase'

function getConfiguredAuth() {
  if (!auth) {
    throw new Error(
      'Firebase is not configured. Add the required VITE_FIREBASE_* values to your .env file.'
    )
  }
  return auth
}

export function subscribeToAuthChanges(onUserChanged, onError) {
  return onAuthStateChanged(getConfiguredAuth(), onUserChanged, onError)
}

export function login(email, password) {
  return signInWithEmailAndPassword(getConfiguredAuth(), email, password)
}

export function signup(email, password) {
  return createUserWithEmailAndPassword(getConfiguredAuth(), email, password)
}

export function logout() {
  return signOut(getConfiguredAuth())
}