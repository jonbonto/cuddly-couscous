import { apiRequest } from '@/lib/api-client'
import type {
  Course,
  CreateCourseRequest,
  PaginatedResponse,
  ApiResponse,
  CourseAnalytics,
} from '@/types/api'

export const coursesApi = {
  /**
   * List courses with optional filters
   */
  list: async (params?: {
    category?: string
    level?: string
    limit?: number
    offset?: number
  }): Promise<PaginatedResponse<Course>> => {
    const queryParams = new URLSearchParams()
    if (params?.category) queryParams.append('category', params.category)
    if (params?.level) queryParams.append('level', params.level)
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.offset) queryParams.append('offset', params.offset.toString())

    return apiRequest('get', `/courses?${queryParams.toString()}`)
  },

  /**
   * Get course by ID
   */
  getById: async (id: string): Promise<Course> => {
    const response = await apiRequest<Course>('get', `/courses/${id}`)
    return response.data!
  },

  /**
   * Create new course
   */
  create: async (data: CreateCourseRequest): Promise<Course> => {
    const response = await apiRequest<Course>('post', '/courses', data)
    return response.data!
  },

  /**
   * Update course
   */
  update: async (id: string, data: Partial<CreateCourseRequest>): Promise<Course> => {
    const response = await apiRequest<Course>('put', `/courses/${id}`, data)
    return response.data!
  },

  /**
   * Delete course
   */
  delete: async (id: string): Promise<ApiResponse> => {
    return apiRequest('delete', `/courses/${id}`)
  },

  /**
   * Publish course
   */
  publish: async (id: string): Promise<ApiResponse> => {
    return apiRequest('post', `/courses/${id}/publish`)
  },

  /**
   * Unpublish course
   */
  unpublish: async (id: string): Promise<ApiResponse> => {
    return apiRequest('post', `/courses/${id}/unpublish`)
  },

  /**
   * Get course analytics
   */
  getAnalytics: async (id: string): Promise<CourseAnalytics> => {
    const response = await apiRequest<CourseAnalytics>('get', `/courses/${id}/analytics`)
    return response.data!
  },

  /**
   * Enroll in course
   */
  enroll: async (id: string): Promise<ApiResponse> => {
    return apiRequest('post', `/courses/${id}/enroll`)
  },
}
