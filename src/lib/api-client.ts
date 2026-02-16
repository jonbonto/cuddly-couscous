import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import type { ApiResponse, ApiError } from '@/types/api'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/v1'

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
})

// Request interceptor - add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAuthToken()
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    const status = error.response?.status
    const requestUrl = error.config?.url || (error.request && (error.request as any).responseURL)

    // Avoid redirect loop for auth endpoints — when the user is attempting
    // to log in/register, we should surface API errors to the UI instead of
    // forcing a navigation back to the login page.
    const isAuthEndpoint = typeof requestUrl === 'string' && /\/auth\/(login|register|forgot-password)/i.test(requestUrl)

    if (status === 401 && !isAuthEndpoint) {
      // Unauthorized - clear token and redirect to login
      clearAuthToken()
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login'
      }
    }

    return Promise.reject(error)
  }
)

// Auth token helpers
const TOKEN_KEY = 'sinau_auth_token'

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearAuthToken(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(TOKEN_KEY)
}

// Generic API request wrapper
export async function apiRequest<T = any>(
  method: 'get' | 'post' | 'put' | 'delete',
  url: string,
  data?: any
): Promise<ApiResponse<T>> {
  try {
    const response = await apiClient.request<ApiResponse<T>>({
      method,
      url,
      data,
    })
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data) {
      throw error.response.data
    }
    throw {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: 'Network error occurred. Please try again.',
      },
    } as ApiError
  }
}

export default apiClient
