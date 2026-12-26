import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { firebaseConfigured } from '../services/firebase'
import {
  login,
  logout,
  signup,
  loginWithGoogle,
  resetPassword,
  sendVerificationEmail,
  refreshUser,
  subscribeToAuthChanges,
} from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(firebaseConfigured))

  useEffect(() => {
    if (!firebaseConfigured) {
      setLoading(false)
      return undefined
    }

    return subscribeToAuthChanges(
      (currentUser) => {
        setUser(currentUser)
        setLoading(false)
      },
      (error) => {
        setLoading(false)
        console.error('Unable to restore the Firebase authentication session.', error)
      }
    )
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      signup,
      logout,
      loginWithGoogle,
      resetPassword,
      sendVerificationEmail,
      refreshUser,
    }),
    [user, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return context
}
