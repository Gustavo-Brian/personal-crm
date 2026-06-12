import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { authApi } from './api'
import type { AuthUser } from './types'

interface AuthContextType {
  user: AuthUser | null
  login:      (email: string, password: string) => Promise<void>
  register:   (name: string, email: string, password: string) => Promise<void>
  logout:     () => void
  updateUser: (data: Partial<AuthUser>) => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const s = localStorage.getItem('crm_user')
    return s ? JSON.parse(s) : null
  })

  const login = useCallback(async (email: string, password: string) => {
    const data = await authApi.login(email, password)
    localStorage.setItem('crm_token', data.token)
    const u = { name: data.name, email: data.email }
    localStorage.setItem('crm_user', JSON.stringify(u))
    setUser(u)
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const data = await authApi.register(name, email, password)
    localStorage.setItem('crm_token', data.token)
    const u = { name: data.name, email: data.email }
    localStorage.setItem('crm_user', JSON.stringify(u))
    setUser(u)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('crm_token')
    localStorage.removeItem('crm_user')
    setUser(null)
  }, [])

  const updateUser = useCallback((data: Partial<AuthUser>) => {
    setUser(prev => {
      if (!prev) return prev
      const updated = { ...prev, ...data }
      localStorage.setItem('crm_user', JSON.stringify(updated))
      return updated
    })
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
