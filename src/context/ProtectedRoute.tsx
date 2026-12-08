
import { Navigate, Outlet } from 'react-router-dom'

import { useAuth } from './AuthContext'

// =====================================
// PROTECTED ROUTE PROPS
// =====================================

interface ProtectedRouteProps {
  allowedRoles: string[]
  children?: React.ReactNode
}

// =====================================
// PROTECTED ROUTE
// =====================================

const ProtectedRoute = ({
  allowedRoles,
  children,
}: ProtectedRouteProps) => {
  const {
    firebaseUser,
    profile,
    loading,
    error,
  } = useAuth()

  // Wait until Firebase authentication is checked.
  if (loading) {
    return (
      <div className="auth-loading">
        <p>Checking your account...</p>
      </div>
    )
  }

  // User is not logged in.
  if (!firebaseUser) {
    return <Navigate to="/login" replace />
  }

  // Could not load the Firestore profile.
  if (error || !profile) {
    return (
      <div className="auth-error">
        <h2>Account information unavailable</h2>
        <p>
          We could not verify your account. Please try logging in again.
        </p>
      </div>
    )
  }

  // Only active accounts can access protected dashboards.
  if (profile.status?.toLowerCase() !== 'active') {
    return (
      <div className="auth-error">
        <h2>Account access restricted</h2>
        <p>
          Your account is not active. Please contact the administrator.
        </p>
      </div>
    )
  }

  // Check whether the user's role is authorized.
  if (!allowedRoles.includes(profile.role)) {
    return <Navigate to="/" replace />
  }

  // Render the protected page.
  return children ? <>{children}</> : <Outlet />
}

export default ProtectedRoute
