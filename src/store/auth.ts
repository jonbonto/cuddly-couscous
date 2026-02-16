import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types/api'
import { authApi } from '@/lib/api/auth'
import { setAuthToken, clearAuthToken } from '@/lib/api-client'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  // Actions
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, full_name: string, role?: 'learner' | 'instructor') => Promise<void>
  logout: () => void
  fetchUser: () => Promise<void>
  updateUser: (data: Partial<User>) => Promise<void>
  setError: (error: string | null) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
          const response = await authApi.login({ email, password })
          const { user, token } = response.data!
          
          setAuthToken(token)
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error: any) {
          set({
            error: error?.error?.message || 'Login failed',
            isLoading: false,
          })
          throw error
        }
      },

      register: async (email: string, password: string, full_name: string, role?: 'learner' | 'instructor') => {
        set({ isLoading: true, error: null })
        try {
          const response = await authApi.register({ email, password, full_name, role })
          const { user, token } = response.data!
          
          setAuthToken(token)
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error: any) {
          set({
            error: error?.error?.message || 'Registration failed',
            isLoading: false,
          })
          throw error
        }
      },

      logout: () => {
        clearAuthToken()
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        })
      },

      fetchUser: async () => {
        set({ isLoading: true, error: null })
        try {
          const user = await authApi.getMe()
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error: any) {
          set({
            error: error?.error?.message || 'Failed to fetch user',
            isLoading: false,
          })
          get().logout()
        }
      },

      updateUser: async (data: Partial<User>) => {
        set({ isLoading: true, error: null })
        try {
          const user = await authApi.updateMe(data)
          set({
            user,
            isLoading: false,
          })
        } catch (error: any) {
          set({
            error: error?.error?.message || 'Failed to update user',
            isLoading: false,
          })
          throw error
        }
      },

      setError: (error: string | null) => {
        set({ error })
      },
    }),
    {
      name: 'sinau-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
