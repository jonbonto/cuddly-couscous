import { apiRequest } from '@/lib/api-client'
import type {
  ApiResponse,
  CourseOverview,
  CourseOverviewResponse,
  Course,
  ModuleSummary,
  CourseProgressSummary,
  LessonPreview,
  Lesson,
  LessonProgress,
} from '@/types/api'

export interface UpdateLessonProgressRequest {
  position_seconds: number
  duration_seconds?: number
  is_completed?: boolean
}

export const learnApi = {
  /** Fetches course overview with modules, progress, and next lesson. */
  getCourseOverview: async (courseId: string): Promise<CourseOverview> => {
    const response = await apiRequest<CourseOverviewResponse | CourseOverview>('get', `/courses/${courseId}/overview`)
    const data = response.data!

    // If backend already returns the legacy `course` wrapper, return as-is
    if ((data as CourseOverview).course) return data as CourseOverview

    // Otherwise map the flattened response shape into the legacy `CourseOverview`
    const flat = data as CourseOverviewResponse

    const course = {
      id: String(flat.id),
      title: flat.title,
      description: typeof flat.description === 'string' ? flat.description : undefined,
      // Fill lightweight defaults so `Course` is well-typed for callers that read title/description
      status: 'published',
      instructor_id: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as unknown as Course

    const modules: ModuleSummary[] = flat.modules.map((m) => ({
      id: String(m.id),
      course_id: String(flat.id),
      title: m.title,
      order: m.order,
      lessons: m.next_lesson
        ? [
            {
              id: String(m.next_lesson.id),
              module_id: String(m.id),
              title: m.next_lesson.title,
              type: m.next_lesson.type,
              order: m.next_lesson.order,
              duration: m.next_lesson.duration,
              is_locked: !!m.next_lesson.is_locked,
              is_completed: false,
            } as LessonPreview,
          ]
        : [],
      total_lessons: m.lessons_count,
      completed_lessons: m.completed_count,
      progress_percentage: m.percent,
    }))

    const progress: CourseProgressSummary = {
      total_lessons: flat.progress.total_lessons,
      completed_lessons: flat.progress.completed_lessons,
      progress_percentage: flat.progress.percent,
    }

    const next_lesson = flat.modules.find((m) => m.next_lesson)?.next_lesson ?? null

    return {
      course,
      modules,
      progress,
      next_lesson: next_lesson ? ({
        id: String(next_lesson.id),
        module_id: String(flat.modules.find((m) => m.next_lesson === next_lesson)?.id ?? ''),
        title: next_lesson.title,
        type: next_lesson.type,
        order: next_lesson.order,
        duration: next_lesson.duration,
        is_locked: !!next_lesson.is_locked,
        is_completed: false,
      } as LessonPreview)
      : null,
      // forward optional aggregated data when present on the flattened response
      assignments: flat.assignments ?? null,
      assignments_count: typeof flat.assignments_count === 'number' ? flat.assignments_count : undefined,
      quizzes: flat.quizzes ?? null,
      quizzes_count: typeof flat.quizzes_count === 'number' ? flat.quizzes_count : undefined,
      next_lesson_id: flat.next_lesson_id ?? undefined,
    }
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
