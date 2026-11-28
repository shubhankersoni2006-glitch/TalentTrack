import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'

interface ProtectedRouteProps {
  children: ReactNode
  allowedRoles?: ('Admin' | 'Trainer' | 'Trainee')[]
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, role } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    const fallback = role === 'Trainee' ? '/trainee/dashboard' : '/trainer/dashboard'
    return <Navigate to={fallback} replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
