import {
  getApps,
  initializeApp,
} from 'firebase/app'

import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const firebaseConfigFields = {
  VITE_FIREBASE_API_KEY: 'apiKey',
  VITE_FIREBASE_AUTH_DOMAIN: 'authDomain',
  VITE_FIREBASE_PROJECT_ID: 'projectId',
  VITE_FIREBASE_STORAGE_BUCKET: 'storageBucket',
  VITE_FIREBASE_MESSAGING_SENDER_ID: 'messagingSenderId',
  VITE_FIREBASE_APP_ID: 'appId',
}

export const missingFirebaseConfig = Object.entries(firebaseConfigFields)
  .filter(([, field]) => !firebaseConfig[field]?.trim())
  .map(([envName]) => envName)

export const firebaseConfigured = missingFirebaseConfig.length === 0

export function getFirebaseApp() {
  if (!firebaseConfigured) return null

  return getApps().find((app) => app.name === '[DEFAULT]')
    || initializeApp(firebaseConfig)
}

export function getFirebaseAuth() {
  const app = getFirebaseApp()
  return app ? getAuth(app) : null
}

export const firebaseApp = getFirebaseApp()

export const auth = firebaseApp ? getAuth(firebaseApp) : null
export const db = firebaseApp
  ? getFirestore(firebaseApp)
  : null
