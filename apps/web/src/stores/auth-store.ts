import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { apiClient } from '@/lib/api-client'
import { AuthResponse, UserRole } from '@pos-wines/types'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  storeId?: string
}

interface AuthStore {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        try {
          const response = await apiClient.post<AuthResponse>('/auth/login', {
            email,
            password,
          })

          const { accessToken, user } = response.data

          if (typeof window !== 'undefined') {
            localStorage.setItem('accessToken', accessToken)
          }

          set({
            user,
            accessToken,
            isAuthenticated: true,
          })
        } catch (error) {
          console.error('Login error in store:', error)
          throw error
        }
      },

      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken')
        }
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
        })
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)
