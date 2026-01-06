"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface User {
  id: number
  name: string
  email: string
  role: "admin" | "manager" | "baker" | "employee"
  avatar?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Comptes de démonstration
const demoAccounts = [
  {
    id: 1,
    name: "Madame Daoud",
    email: "admin@madamedaoud.com",
    password: "admin123",
    role: "admin" as const,
    avatar: "/admin-avatar.png",
  },
  {
    id: 2,
    name: "Marie Dubois",
    email: "marie@madamedaoud.com",
    password: "marie123",
    role: "manager" as const,
    avatar: "/manager-avatar.png",
  },
  {
    id: 3,
    name: "Pierre Martin",
    email: "pierre@madamedaoud.com",
    password: "pierre123",
    role: "baker" as const,
    avatar: "/baker-avatar.png",
  },
  {
    id: 4,
    name: "Jean Ouvrier",
    email: "ouvrier@madamedaoud.com",
    password: "ouvrier123",
    role: "employee" as const,
    avatar: "/baker-avatar.png",
  },
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté
    const savedUser = localStorage.getItem("user")
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (error) {
        localStorage.removeItem("user")
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true)

    // Simuler un délai d'API
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const account = demoAccounts.find((acc) => acc.email === email && acc.password === password)

    if (account) {
      const userData = {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
        avatar: account.avatar,
      }
      setUser(userData)
      localStorage.setItem("user", JSON.stringify(userData))
      setIsLoading(false)
      return true
    }

    setIsLoading(false)
    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
