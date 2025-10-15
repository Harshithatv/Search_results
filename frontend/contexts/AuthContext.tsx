'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import Cookies from 'js-cookie'
import axios from 'axios'
import { config } from '@/lib/config'

interface User {
  id: string
  email: string
  name: string
  avatar?: string
  status?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const token = Cookies.get('token')
      
      if (token) {
        try {
          // Set the authorization header first
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          // Validate the token by fetching user profile
              const response = await axios.post(`${config.api.baseUrl}${config.api.endpoints.auth.profile}`)
          
          if (response.data && (response.data.id || response.data.userId)) {
            // Handle both id and userId fields
            const userData = {
              id: response.data.id || response.data.userId,
              email: response.data.email,
              name: response.data.name || 'User',
              avatar: response.data.avatar,
              status: response.data.status
            }
            setUser(userData)
            setIsAuthenticated(true)
          } else {
            throw new Error('Invalid user data')
          }
        } catch (error) {
          console.error('Token validation failed:', error)
          // Token is invalid, clear it
          Cookies.remove('token')
          delete axios.defaults.headers.common['Authorization']
          setUser(null)
          setIsAuthenticated(false)
        }
      } else {
        setUser(null)
        setIsAuthenticated(false)
      }
      setLoading(false)
    }

    initializeAuth()
  }, [])

  // Listen for page visibility changes to re-validate auth
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        const token = Cookies.get('token')
        if (token && !isAuthenticated) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          fetchUser()
        }
      }
    }

    // Listen for storage changes (cross-tab sync)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token') {
        if (e.newValue && !isAuthenticated) {
          // Token was added in another tab
          axios.defaults.headers.common['Authorization'] = `Bearer ${e.newValue}`
          fetchUser()
        } else if (!e.newValue && isAuthenticated) {
          // Token was removed in another tab
          setUser(null)
          setIsAuthenticated(false)
          delete axios.defaults.headers.common['Authorization']
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('storage', handleStorageChange)
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [isAuthenticated])

  const fetchUser = async () => {
    try {
              const response = await axios.post(`${config.api.baseUrl}${config.api.endpoints.auth.profile}`)
      
      if (response.data && (response.data.id || response.data.userId)) {
        // Handle both id and userId fields
        const userData = {
          id: response.data.id || response.data.userId,
          email: response.data.email,
          name: response.data.name || 'User',
          avatar: response.data.avatar,
          status: response.data.status
        }
        setUser(userData)
        setIsAuthenticated(true)
      } else {
        throw new Error('Invalid user data')
      }
    } catch (error) {
      console.error('Failed to fetch user profile:', error)
      Cookies.remove('token')
      delete axios.defaults.headers.common['Authorization']
      setUser(null)
      setIsAuthenticated(false)
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post(`${config.api.baseUrl}${config.api.endpoints.auth.login}`, {
        email,
        password,
      })
      
      const { access_token, user: userData } = response.data
      
      if (!access_token || !userData) {
        throw new Error('Invalid response from server')
      }
      
      // Set cookie with proper options
      Cookies.set('token', access_token, { 
        expires: config.cookie.expires, 
        secure: config.cookie.secure,
        sameSite: config.cookie.sameSite
      })
      
      // Set axios header
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
      
      // Update state
      setUser(userData)
      setIsAuthenticated(true)
      
      // Trigger storage event for cross-tab sync
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'token',
        newValue: access_token
      }))
      
      return { success: true }
    } catch (error: any) {
      console.error('Login failed:', error)
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed' 
      }
    }
  }

  const register = async (email: string, password: string, name: string) => {
    try {
      const response = await axios.post(`${config.api.baseUrl}${config.api.endpoints.auth.register}`, {
        email,
        password,
        name,
      })
      
      return { success: true, user: response.data }
    } catch (error: any) {
      console.error('Registration failed:', error)
      return { 
        success: false, 
        error: error.response?.data?.message || 'Registration failed' 
      }
    }
  }

  const logout = () => {
    // Clear cookie
    Cookies.remove('token')
    
    // Clear axios header
    delete axios.defaults.headers.common['Authorization']
    
    // Update state
    setUser(null)
    setIsAuthenticated(false)
    
    // Trigger storage event for cross-tab sync
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'token',
      newValue: null
    }))
  }

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
