import { beforeEach, describe, expect, it, vi } from 'vitest'
import { learnApi } from './learn'

vi.mock('@/lib/api-client', () => ({
  apiRequest: vi.fn(),
}))

import { apiRequest } from '@/lib/api-client'

const mockedApiRequest = vi.mocked(apiRequest)

describe('learnApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return course overview when course has modules', async () => {
    const mockOverview = {
      course: { id: 'course-1', title: 'TypeScript Basics', status: 'published' },
      modules: [{ id: 'module-1', title: 'Intro', lessons: [], order: 1 }],
      progress: { total_lessons: 8, completed_lessons: 2, progress_percentage: 25 },
      next_lesson: { id: 'lesson-3', title: 'Interfaces', is_completed: false, is_locked: false },
    }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: mockOverview })

    const result = await learnApi.getCourseOverview('course-1')

    expect(mockedApiRequest).toHaveBeenCalledWith('get', '/courses/course-1/overview')
    expect(result).toEqual(mockOverview)
  })

  it('should support empty course overview boundary case', async () => {
    const emptyOverview = {
      course: { id: 'course-empty', title: 'Empty Course', status: 'published' },
      modules: [],
      progress: { total_lessons: 0, completed_lessons: 0, progress_percentage: 0 },
      next_lesson: null,
    }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: emptyOverview })

    const result = await learnApi.getCourseOverview('course-empty')

    expect(result.modules).toHaveLength(0)
    expect(result.progress.progress_percentage).toBe(0)
    expect(result.next_lesson).toBeNull()
  })

  it('should map flattened overview response into legacy CourseOverview shape', async () => {
    const flatOverview = {
      id: 1,
      title: 'React Foundation',
      description: 'react foundation wifor beginner level',
      modules: [
        {
          id: 1,
          title: 'Javascript es6',
          order: 0,
          lessons_count: 1,
          completed_count: 0,
          percent: 0,
          next_lesson: {
            id: 1,
            title: 'string',
            type: 'video',
            duration: 0,
            order: 0,
            is_locked: false,
          },
          is_locked: false,
        },
      ],
      assignments: [
        { id: 1, title: 'string', unlock_after_module_id: 0, is_locked: false },
      ],
      quizzes: null,
      assignments_count: 1,
      quizzes_count: 0,
      progress: { percent: 0, completed_lessons: 0, total_lessons: 2 },
      next_lesson_id: 1,
    }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: flatOverview })

    const result = await learnApi.getCourseOverview('course-1')

    expect(result.course.title).toBe('React Foundation')
    expect(result.modules).toHaveLength(1)
    expect(result.modules[0].total_lessons).toBe(1)
    expect(result.progress.progress_percentage).toBe(0)
    expect(result.next_lesson).not.toBeNull()
    expect(result.next_lesson?.id).toBe('1')
  })

  it('should forward quizzes from flattened overview to CourseOverview', async () => {
    const flatWithQuizzes = {
      id: 2,
      title: 'Course with quizzes',
      description: null,
      modules: [],
      assignments: null,
      quizzes: [
        { id: 'q1', lesson_id: 'l1', title: 'Intro Quiz', passing_score: 70 },
        { id: 'q2', lesson_id: 'l2', title: 'Final Quiz', passing_score: 80 },
      ],
      assignments_count: 0,
      quizzes_count: 2,
      progress: { percent: 0, completed_lessons: 0, total_lessons: 0 },
      next_lesson_id: null,
    }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: flatWithQuizzes })

    const result = await learnApi.getCourseOverview('course-2')

    expect(result.quizzes).toHaveLength(2)
    expect(result.quizzes_count).toBe(2)
    expect(result.quizzes?.[0].title).toBe('Intro Quiz')
  })

  it('should fetch lesson detail by lesson id', async () => {
    const lesson = {
      id: 'lesson-1',
      module_id: 'module-1',
      title: 'Getting Started',
      type: 'video',
      captions_url: 'https://cdn.example.com/captions/lesson-1.vtt',
      transcript_text: 'Welcome to this lesson',
      captions_status: 'ready',
      captions_generated_at: '2026-02-16T10:00:00Z',
      order: 1,
      created_at: '2026-01-01T00:00:00Z',
    }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: lesson })

    const result = await learnApi.getLesson('lesson-1')

    expect(mockedApiRequest).toHaveBeenCalledWith('get', '/lessons/lesson-1')
    expect(result).toEqual(lesson)
    expect(result.captions_status).toBe('ready')
  })

  it('should post progress updates with expected payload', async () => {
    const progressPayload = {
      position_seconds: 120,
      duration_seconds: 600,
      is_completed: false,
    }

    const progress = {
      id: 'progress-1',
      user_id: 'user-1',
      lesson_id: 'lesson-1',
      time_spent: 120,
    }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: progress })

    const result = await learnApi.updateProgress('lesson-1', progressPayload)

    expect(mockedApiRequest).toHaveBeenCalledWith(
      'post',
      '/lessons/lesson-1/progress',
      progressPayload
    )
    expect(result).toEqual(progress)
  })

  it('should mark lesson as complete', async () => {
    mockedApiRequest.mockResolvedValueOnce({ success: true, message: 'completed' })

    const result = await learnApi.markLessonComplete('lesson-1')

    expect(mockedApiRequest).toHaveBeenCalledWith('post', '/lessons/lesson-1/complete')
    expect(result.success).toBe(true)
  })
})
