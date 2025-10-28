"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

export interface User {
  id: number
  username: string
  email: string
  role?: { id: number; name: string; description?: string }
  firstName?: string
  lastName?: string
  phone?: string
  birthDate?: string
  department?: string
  position?: string
  isActive?: boolean
  avatar?: { url: string }
  jwt?: string
}

interface AuthContextType {
  user: User | null
  login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  isLoading: boolean
  isAuthenticated: boolean // BU SATIRI EKLE
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const API_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("jwt")
    const userData = localStorage.getItem("user")
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData)
        setUser({ ...parsedUser, jwt: token })
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem("user")
        localStorage.removeItem("jwt")
      }
    }
    setIsLoading(false)
  }, [])

  const fetchUser = async (token: string) => {
    try {
      const res = await fetch(`${API_URL}/api/users/me?populate=*`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        localStorage.setItem("user", JSON.stringify(data))
        setUser({ ...data, jwt: token })
      } else {
        localStorage.removeItem("jwt")
        localStorage.removeItem("user")
      }
    } catch (err) {
      console.error(err)
      localStorage.removeItem("jwt")
      localStorage.removeItem("user")
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (identifier: string, password: string) => {
    try {
      const res = await fetch(`${API_URL}/api/auth/local`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => null)
        return { success: false, error: errData?.error?.message || "Giriş başarısız" }
      }

      const data = await res.json()
      localStorage.setItem("jwt", data.jwt)
      localStorage.setItem("user", JSON.stringify(data.user))
      setUser(data.user)
      return { success: true }
    } catch (err) {
      console.error(err)
      return { success: false, error: "Giriş sırasında hata oluştu" }
    }
  }

  const logout = () => {
    localStorage.removeItem("jwt")
    localStorage.removeItem("user")
    setUser(null)
    window.location.href = "/login"
  }

  const value: AuthContextType = {
    user,
    login,
    logout,
    isLoading,
    isAuthenticated: !!user // BU SATIRI EKLE
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}