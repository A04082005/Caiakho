const functions = require('firebase-functions/v1')
const { initializeApp, getApps } = require('firebase-admin/app')
const { getAuth } = require('firebase-admin/auth')

if (getApps().length === 0) initializeApp()

// Firebase Auth creation events run after the account is created. The client
// refreshes its token on its first Supabase request if this claim has not
// propagated yet.
exports.assignSupabaseRoleOnUserCreate = functions.auth.user().onCreate(
  async (user) => {
    await getAuth().setCustomUserClaims(user.uid, {
      ...(user.customClaims || {}),
      role: 'authenticated',
    })
  },
)
