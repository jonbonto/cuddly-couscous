import { apiRequest } from '@/lib/api-client'
import type {
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  ApiResponse,
} from '@/types/api'

export const authApi = {
  /**
   * Register a new user
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    return apiRequest<AuthResponse['data']>('post', '/auth/register', data)
  },

  /**
   * Login user
   */
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    return apiRequest<AuthResponse['data']>('post', '/auth/login', data)
  },

  /**
   * Request password reset
   */
  forgotPassword: async (email: string): Promise<ApiResponse> => {
    return apiRequest('post', '/auth/forgot-password', { email })
  },

  /**
   * Reset password with token
   */
  resetPassword: async (token: string, new_password: string): Promise<ApiResponse> => {
    return apiRequest('post', '/auth/reset-password', { token, new_password })
  },

  /**
   * Change password for authenticated user
   */
  changePassword: async (
    current_password: string,
    new_password: string
  ): Promise<ApiResponse> => {
    return apiRequest('post', '/auth/change-password', {
      current_password,
      new_password,
    })
  },

  /**
   * Get current user profile
   */
  getMe: async (): Promise<User> => {
    const response = await apiRequest<User>('get', '/users/me')
    return response.data!
  },

  /**
   * Update current user profile
   */
  updateMe: async (data: Partial<User>): Promise<User> => {
    const response = await apiRequest<User>('put', '/users/me', data)
    return response.data!
  },
}
