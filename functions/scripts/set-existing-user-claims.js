const { initializeApp, getApps } = require('firebase-admin/app')
const { getAuth } = require('firebase-admin/auth')

if (getApps().length === 0) initializeApp()

async function assignClaimsToExistingUsers() {
  let pageToken
  let updated = 0

  do {
    const page = await getAuth().listUsers(1000, pageToken)
    pageToken = page.pageToken

    for (const user of page.users) {
      await getAuth().setCustomUserClaims(user.uid, {
        ...(user.customClaims || {}),
        role: 'authenticated',
      })
      updated += 1
    }
  } while (pageToken)

  console.log(`Assigned the authenticated role to ${updated} Firebase users.`)
}

assignClaimsToExistingUsers().catch((error) => {
  console.error('Could not assign Firebase custom claims:', error)
  process.exitCode = 1
})
