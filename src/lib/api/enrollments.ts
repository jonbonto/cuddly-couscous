import { apiRequest } from '@/lib/api-client'
import { coursesApi } from '@/lib/api/courses'
import type { Enrollment, CourseProgress, PaginatedResponse } from '@/types/api'

export const enrollmentsApi = {
  /**
   * Get user's enrollments
   * @param options.includeCourse - when true, attempt to populate `enrollment.course`
   *   by fetching the course details when the backend response omits it.
   */
  list: async (options?: { includeCourse?: boolean }): Promise<PaginatedResponse<Enrollment>> => {
    const response = await apiRequest<Array<Enrollment>>('get', '/me/enrollments')
    if (!options?.includeCourse) return response

    // best-effort: fetch course details for enrollments missing `course`
    const paginated = response.data ?? { data: [] }
    const enrollments = paginated.data ?? []

    const enriched = await Promise.all(
      enrollments.map(async (enr) => {
        if (enr.course) return enr
        try {
          const course = await coursesApi.getById(String(enr.course_id))
          return { ...enr, course }
        } catch (err) {
          // If course fetch fails, return original enrollment unchanged
          return enr
        }
      })
    )

    return { ...response, data: { ...paginated, data: enriched } }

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
