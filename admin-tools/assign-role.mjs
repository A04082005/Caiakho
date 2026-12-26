
import { initializeApp, applicationDefault } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

initializeApp({
  credential: applicationDefault(),
})

const adminAuth = getAuth()

async function assignRoleToUser(uid) {
  const user = await adminAuth.getUser(uid)

  // Preserve existing custom claims.
  const existingClaims = user.customClaims || {}

  await adminAuth.setCustomUserClaims(uid, {
    ...existingClaims,
    role: 'authenticated',
  })

  console.log(`Updated user: ${uid}`)
}

async function assignRoleToAllUsers() {
  let pageToken

  do {
    const result = await adminAuth.listUsers(1000, pageToken)

    for (const user of result.users) {
      await assignRoleToUser(user.uid)
    }

    pageToken = result.pageToken
  } while (pageToken)

  console.log('Finished updating existing Firebase users.')
}

async function main() {
  const uid = process.argv[2]

  if (uid === '--all') {
    await assignRoleToAllUsers()
  } else if (uid) {
    await assignRoleToUser(uid)
  } else {
    console.log('Usage:')
    console.log('node assign-role.mjs --all')
    console.log('node assign-role.mjs FIREBASE_USER_UID')
  }
}

main().catch((error) => {
  console.error('Claim assignment failed:', error)
  process.exitCode = 1
})
