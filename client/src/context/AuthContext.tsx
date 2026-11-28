/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { AuthResponse, UserRole } from '../types'

interface AuthContextType {
  token: string | null
  fullName: string | null
  email: string | null
  role: UserRole | null
  profilePicturePath: string | null
  isAuthenticated: boolean
  login: (authResponse: AuthResponse) => void
  updateProfilePicture: (profilePicturePath: string | null) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
  const [fullName, setFullName] = useState<string | null>(localStorage.getItem('fullName'))
  const [email, setEmail] = useState<string | null>(localStorage.getItem('email'))
  const [role, setRole] = useState<UserRole | null>(localStorage.getItem('role') as UserRole | null)
  const [profilePicturePath, setProfilePicturePath] = useState<string | null>(localStorage.getItem('profilePicturePath'))

  const logout = () => {
    localStorage.clear()
    setToken(null)
    setFullName(null)
    setEmail(null)
    setRole(null)
    setProfilePicturePath(null)
  }

  useEffect(() => {
    const expiresAt = localStorage.getItem('expiresAt')
    if (expiresAt && new Date(expiresAt) < new Date()) {
      const timer = window.setTimeout(logout, 0)
      return () => window.clearTimeout(timer)
    }

    return undefined
  }, [])

  const login = (authResponse: AuthResponse) => {
    localStorage.setItem('token', authResponse.token)
    localStorage.setItem('fullName', authResponse.fullName)
    localStorage.setItem('email', authResponse.email)
    localStorage.setItem('role', authResponse.role)
    if (authResponse.profilePicturePath) {
      localStorage.setItem('profilePicturePath', authResponse.profilePicturePath)
    } else {
      localStorage.removeItem('profilePicturePath')
    }
    localStorage.setItem('expiresAt', authResponse.expiresAt)

    setToken(authResponse.token)
    setFullName(authResponse.fullName)
    setEmail(authResponse.email)
    setRole(authResponse.role)
    setProfilePicturePath(authResponse.profilePicturePath ?? null)
  }

  const updateProfilePicture = useCallback((newProfilePicturePath: string | null) => {
    if (newProfilePicturePath) {
      localStorage.setItem('profilePicturePath', newProfilePicturePath)
    } else {
      localStorage.removeItem('profilePicturePath')
    }
    setProfilePicturePath(newProfilePicturePath)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        token,
        fullName,
        email,
        role,
        profilePicturePath,
        isAuthenticated: !!token,
        login,
        updateProfilePicture,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
