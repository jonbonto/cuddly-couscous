import { apiRequest } from '@/lib/api-client'
import type { Enrollment, CourseProgress, PaginatedResponse } from '@/types/api'

export const enrollmentsApi = {
  /**
   * Get user's enrollments
   */
  list: async (): Promise<PaginatedResponse<Enrollment>> => {
    return apiRequest('get', '/me/enrollments')
  },

  /**
   * Get enrollment by ID
   */
  getById: async (id: string): Promise<Enrollment> => {
    const response = await apiRequest<Enrollment>('get', `/enrollments/${id}`)
    return response.data!
  },

  /**
   * Get enrollment progress
   */
  getProgress: async (id: string): Promise<CourseProgress> => {
    const response = await apiRequest<CourseProgress>('get', `/enrollments/${id}/progress`)
    return response.data!
  },

  /**
   * Unenroll from course
   */
  delete: async (id: string) => {
    return apiRequest('delete', `/enrollments/${id}`)
  },
}
