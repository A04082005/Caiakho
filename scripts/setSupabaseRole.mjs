import { readFile } from 'node:fs/promises'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH

if (!serviceAccountPath) {
  throw new Error('Firebase service account path is missing.')
}

const serviceAccount = JSON.parse(
  await readFile(serviceAccountPath, 'utf8')
)

initializeApp({
  credential: cert(serviceAccount),
})

const uid = 'kq8zcMPEWzUcyqUikH0Ju3HrIYA2'

async function setRole() {
  const adminAuth = getAuth()

  // Preserve any existing custom claims.
  const user = await adminAuth.getUser(uid)

  await adminAuth.setCustomUserClaims(uid, {
    ...user.customClaims,
    role: 'authenticated',
  })

  console.log('SUCCESS: Supabase role assigned to Firebase user.')
}

setRole().catch(console.error)
