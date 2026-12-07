// src/contexts/AuthContext.tsx
'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { isPreservedCookie, isPreservedStorageKey } from '@/lib/tracking/constants'

interface User {
  id: string
  name: string
  email: string
  role: string
  avatarUrl?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (userData: User, token: string) => void
  logout: () => void
  checkAuth: () => void
  requireAuth: (onAuthRequired?: () => void) => boolean
  updateUser: (updatedData: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  // Verificar periodicamente se o usuário deve ser deslogado
  useEffect(() => {
    if (!isAuthenticated) return

    const checkAutoLogout = () => {
      const lastLoginTime = localStorage.getItem('lastLoginTime')
      if (lastLoginTime) {
        const oneDayInMs = 24 * 60 * 60 * 1000 // 1 dia em milissegundos
        const timeSinceLogin = Date.now() - parseInt(lastLoginTime)

        if (timeSinceLogin >= oneDayInMs) {
          // Se passou 1 dia, fazer logout automático
          clearAllCookies()
          setUser(null)
          setIsAuthenticated(false)
          window.location.href = '/auth/login'
        }
      }
    }

    // Verificar a cada 5 minutos
    const intervalId = setInterval(checkAutoLogout, 5 * 60 * 1000)

    // Verificar quando o usuário volta à aba
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        checkAutoLogout()
      }
    }

    // Verificar quando a página ganha foco
    const handleFocus = () => {
      checkAutoLogout()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleFocus)

    return () => {
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
    }
  }, [isAuthenticated])

  // Função para limpar todos os cookies
  const clearStorageKeepingTracking = (storage: Storage) => {
    Object.keys(storage)
      .filter((key) => !isPreservedStorageKey(key))
      .forEach((key) => storage.removeItem(key))
  }

  const clearAllCookies = () => {
    // Verificar se estamos no cliente
    if (typeof window === 'undefined') return

    // Limpar todos os cookies do domínio atual
    document.cookie.split(";").forEach((c) => {
      const eqPos = c.indexOf("=")
      const name = eqPos > -1 ? c.substr(0, eqPos) : c
      // Preserva consentimento e identificadores de rastreamento (nunca o token)
      if (isPreservedCookie(name.trim())) return
      document.cookie = `${name.trim()}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`
      document.cookie = `${name.trim()}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`
      document.cookie = `${name.trim()}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${window.location.hostname}`
    })

    // Limpar localStorage
    clearStorageKeepingTracking(localStorage)

    // Limpar sessionStorage
    clearStorageKeepingTracking(sessionStorage)
  }

  const checkAuth = () => {
    // Verificar se estamos no cliente antes de acessar localStorage
    if (typeof window === 'undefined') {
      setIsLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')
      const lastLoginTime = localStorage.getItem('lastLoginTime')

      if (token && userData && lastLoginTime) {
        const oneDayInMs = 24 * 60 * 60 * 1000
        const timeSinceLogin = Date.now() - parseInt(lastLoginTime)

        if (timeSinceLogin >= oneDayInMs) {
          // Se passou 1 dia, fazer logout automático
          clearAllCookies()
          setUser(null)
          setIsAuthenticated(false)
          window.location.href = '/auth/login'
          return
        }

        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
        setIsAuthenticated(true)
      } else {
        setUser(null)
        setIsAuthenticated(false)
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error)
      setUser(null)
      setIsAuthenticated(false)
    } finally {
      setIsLoading(false)
    }
  }

  const login = (userData: User, token: string) => {
    // Verificar se estamos no cliente
    if (typeof window === 'undefined') return

    const currentTime = Date.now().toString()
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', token)
    localStorage.setItem('lastLoginTime', currentTime)
    setUser(userData)
    setIsAuthenticated(true)
  }

  const logout = () => {
    clearAllCookies()
    setUser(null)
    setIsAuthenticated(false)
  }

  const requireAuth = (onAuthRequired?: () => void) => {
    if (!isAuthenticated) {
      if (onAuthRequired) {
        onAuthRequired()
      } else {
        window.location.href = '/auth/login'
      }
      return false
    }
    return true
  }

  const updateUser = (updatedData: Partial<User>) => {
    if (!user) return
    const newUser = { ...user, ...updatedData }
    setUser(newUser)
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(newUser))
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoading,
      login,
      logout,
      checkAuth,
      requireAuth,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
