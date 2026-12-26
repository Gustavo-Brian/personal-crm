import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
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
  const [user, setUser] = useState<AuthUser | null>(() => {
    const s = localStorage.getItem('crm_user')
    return s ? JSON.parse(s) : null
  })

  const saveSession = useCallback(({ token, name, email }: AuthResponse) => {
    localStorage.setItem('crm_token', token)
    localStorage.setItem('crm_user', JSON.stringify({ name, email }))
    setUser({ name, email })
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    saveSession(await authApi.login(email, password))
  }, [saveSession])

  const register = useCallback(async (name: string, email: string, password: string) => {
    saveSession(await authApi.register(name, email, password))
  }, [saveSession])

  const logout = useCallback(() => {
    localStorage.removeItem('crm_token')
    localStorage.removeItem('crm_user')
    setUser(null)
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
