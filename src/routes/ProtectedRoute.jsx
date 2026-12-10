import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Skeleton } from '../components/common'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <main className="protected-loading">
        <div aria-label="Loading account">
          <Skeleton className="protected-loading__line" />
          <Skeleton className="protected-loading__card" />
        </div>
      </main>
    )
  }

  return user ? children : <Navigate to="/" replace />
}

export default ProtectedRoute