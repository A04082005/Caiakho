import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'

export async function getOnboardingProfile(userId) {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  if (!userId) {
    throw new Error('A user ID is required to load the profile.')
  }

  const profileSnapshot = await getDoc(doc(db, 'users', userId))
  return profileSnapshot.exists() ? profileSnapshot.data() : null
}

export async function saveOnboardingProfile(profile) {
  if (!db) {
    throw new Error('Firestore is not configured.')
  }

  const user = auth?.currentUser

  if (!user) {
    throw new Error('Please sign in again before saving your profile.')
  }

  await setDoc(
    doc(db, 'users', user.uid),
    {
      uid: user.uid,
      fullName: profile.fullName,
      age: profile.age,
      isAdultConfirmed: profile.isAdultConfirmed,
      country: profile.country,
      state: profile.state,
      city: profile.city,
      occupation: profile.occupation,
      employmentType: profile.employmentType,
      phoneNumber: profile.phoneNumber,
      phoneVerified: false,
      usageMode: profile.usageMode,
      onboardingComplete: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}
