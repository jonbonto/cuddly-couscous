import { apiRequest } from '@/lib/api-client'
import type { ApiResponse, CourseOverview, Lesson, LessonProgress } from '@/types/api'

export interface UpdateLessonProgressRequest {
  position_seconds: number
  duration_seconds?: number
  is_completed?: boolean
}

export const learnApi = {
  /** Fetches course overview with modules, progress, and next lesson. */
  getCourseOverview: async (courseId: string): Promise<CourseOverview> => {
    const response = await apiRequest<CourseOverview>('get', `/courses/${courseId}/overview`)
    return response.data!
  },

  /** Fetches lesson detail by lesson identifier. */
  getLesson: async (lessonId: string): Promise<Lesson> => {
    const response = await apiRequest<Lesson>('get', `/lessons/${lessonId}`)
    return response.data!
  },

  /** Updates lesson consumption progress. */
  updateProgress: async (
    lessonId: string,
    payload: UpdateLessonProgressRequest
  ): Promise<LessonProgress> => {
    const response = await apiRequest<LessonProgress>('post', `/lessons/${lessonId}/progress`, payload)
    return response.data!
  },

  /** Marks a lesson as completed for the active learner. */
  markLessonComplete: async (lessonId: string): Promise<ApiResponse> => {
    return apiRequest('post', `/lessons/${lessonId}/complete`)
  },
}
