"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User, UserRole, LoginResponse } from "@/types"
import { api } from "@/lib/api-client"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  hasPermission: (allowedRoles: UserRole[]) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const restoreSession = () => {
    const storedUser = localStorage.getItem("alves_user")
    if (!storedUser) return null
    return JSON.parse(storedUser)
  }

  const saveSession = (data: LoginResponse) => {
    localStorage.setItem("alves_token", data.token)
    localStorage.setItem("alves_user", JSON.stringify(data.user))
  }

  const clearSession = () => {
    localStorage.removeItem("alves_token")
    localStorage.removeItem("alves_user")
  }

  const login = async (email: string, password: string) => {
    try {
      const response = await api.auth.login(email, password)
      if (!response?.token || !response?.user) {
        throw new Error("Invalid login response")
      }

      saveSession(response)
      setUser(response.user)
    } catch (error: any) {
      throw new Error(error?.message || "Login failed")
    }
  }

  const logout = () => {
    clearSession()
    setUser(null)
  }

  const hasPermission = (allowedRoles: UserRole[]) => {
    if (!user) return false
    if (!user.role_name) return false
    return allowedRoles.includes(user.role_name as UserRole)
  }

  useEffect(() => {
    const restored = restoreSession()
    if (restored) setUser(restored)
    setIsLoading(false)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return ctx
}