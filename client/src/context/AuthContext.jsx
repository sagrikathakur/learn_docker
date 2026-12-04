import React, { createContext, useContext, useState, useEffect } from 'react'
import { loginUserApi, registerUserApi } from '../services/api.js'

const AuthContext = createContext(null)

const readStoredUser = () => {
  try {
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login') // 'login' | 'register'

  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode)
    setAuthModalOpen(true)
  }

  const closeAuthModal = () => {
    setAuthModalOpen(false)
  }

  const submitAuth = async ({ mode, name, email, password }) => {
    const res =
      mode === 'register'
        ? await registerUserApi(name, email, password)
        : await loginUserApi(email, password)

    if (res && res.success) {
      localStorage.setItem('token', res.token)
      localStorage.setItem('user', JSON.stringify(res.user))
      setUser(res.user)
      setAuthModalOpen(false)
      return { success: true }
    }

    return { success: false, message: res?.message || 'Authentication failed' }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  // Keep user state synced if localStorage changes in another tab
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'user') {
        setUser(readStoredUser())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        authModalOpen,
        authMode,
        setAuthMode,
        openAuthModal,
        closeAuthModal,
        submitAuth,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
