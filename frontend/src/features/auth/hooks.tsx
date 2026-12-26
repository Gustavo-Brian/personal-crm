import api, { readSession, saveSessionData, endSession } from '../../core/api/client'
import { useEffect, createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { authApi } from './api'
import type { AuthResponse, AuthUser } from './types'

interface AuthContextType {
  user: AuthUser | null
  login:      (email: string, password: string) => Promise<void>
  register:   (name: string, email: string, password: string) => Promise<void>
  logout:     () => void
  saveSession: (data: AuthResponse) => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(() => {
    localStorage.removeItem('crm_user')
    localStorage.removeItem('crm_token')
    return readSession()
  })
  const user = session && { name: session.name, email: session.email }
  useEffect(() => {
    if (!session) return
    const timer = window.setTimeout(() => endSession('?expired'), Date.parse(session.expiresAt) - Date.now())
    return () => window.clearTimeout(timer)
  }, [session])

  const saveSession = useCallback((data: AuthResponse) => {
    saveSessionData(data)
    setSession(data)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    saveSession(await authApi.login(email, password))
  }, [saveSession])

  const register = useCallback(async (name: string, email: string, password: string) => {
    saveSession(await authApi.register(name, email, password))
  }, [saveSession])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
      endSession('')
    } catch {
      endSession('?localLogout')
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, register, logout, saveSession, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
