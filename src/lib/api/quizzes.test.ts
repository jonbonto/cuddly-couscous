import { beforeEach, describe, expect, it, vi } from 'vitest'
import { quizzesApi } from './quizzes'

vi.mock('@/lib/api-client', () => ({
  apiRequest: vi.fn(),
}))

import { apiRequest } from '@/lib/api-client'

const mockedApiRequest = vi.mocked(apiRequest)

describe('quizzesApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should fetch quiz detail by id', async () => {
    const quiz = {
      id: 'quiz-1',
      lesson_id: 'lesson-1',
      title: 'Checkpoint Quiz',
      passing_score: 70,
      max_attempts: 3,
      can_attempt: true,
      questions: [],
    }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: quiz })

    const result = await quizzesApi.getQuiz('quiz-1')

    expect(mockedApiRequest).toHaveBeenCalledWith('get', '/quizzes/quiz-1')
    expect(result).toEqual(quiz)
  })

  it('should start a quiz attempt and return questions', async () => {
    const attempt = {
      id: 'attempt-1',
      user_id: 'user-1',
      quiz_id: 'quiz-1',
      score: null,
      started_at: '2026-02-16T00:00:00Z',
    }
    const questions = [
      {
        id: 2,
        quiz_id: 'quiz-1',
        type: 'multiple_choice',
        question: 'Question 1',
        options: '["A","B","C","Dengan Ini salah"]',
        points: 5,
        order: 1,
        created_at: '2026-02-16T00:00:00Z',
      },
      {
        id: 3,
        quiz_id: 'quiz-1',
        type: 'true_false',
        question: 'True or False',
        options: '["True","False"]',
        points: 5,
        order: 2,
        created_at: '2026-02-16T00:00:00Z',
      },
      {
        id: 4,
        quiz_id: 'quiz-1',
        type: 'multiple_select',
        question: 'Select 2',
        options: '["1","2","3"]',
        points: 10,
        order: 3,
        created_at: '2026-02-16T00:00:00Z',
      },
    ]

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: { attempt, questions } })

    const result = await quizzesApi.startAttempt('quiz-1')

    expect(mockedApiRequest).toHaveBeenCalledWith('post', '/quizzes/quiz-1/attempts')
    expect(result.questions).toEqual(questions)
    expect(result.attempt).toEqual(attempt)
  })

  it('should submit attempt when timer expires (auto submit edge case)', async () => {
    const payload = {
      answers: [{ question_id: 'q1', selected_option_ids: ['opt-a'] }],
      time_spent_seconds: 900,
      auto_submitted: true,
    }

    const submissionResult = {
      attempt: {
        id: 'attempt-1',
        user_id: 'user-1',
        quiz_id: 'quiz-1',
        score: 60,
        is_passed: false,
        started_at: '2026-02-16T00:00:00Z',
        completed_at: '2026-02-16T00:15:00Z',
      },
      score: 60,
      passed: false,
      correct_answers: 3,
      total_questions: 5,
    }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: submissionResult })

    const result = await quizzesApi.submitAttempt('quiz-1', 'attempt-1', payload)

    expect(mockedApiRequest).toHaveBeenCalledWith(
      'post',
      '/quizzes/quiz-1/attempts/attempt-1/submit',
      payload
    )
    expect(result.passed).toBe(false)
  })

  it('should handle max-attempts reached boundary from API response', async () => {
    mockedApiRequest.mockRejectedValueOnce({
      success: false,
      error: {
        code: 'MAX_ATTEMPTS_REACHED',
        message: 'You have reached the maximum attempts for this quiz.',
      },
    })

    await expect(quizzesApi.startAttempt('quiz-1')).rejects.toMatchObject({
      success: false,
      error: {
        code: 'MAX_ATTEMPTS_REACHED',
      },
    })
  })

  it('should create, update, and delete a quiz', async () => {
    const createPayload = { title: 'New Quiz', passing_score: 70, time_limit: 10, questions: [] }
    mockedApiRequest.mockResolvedValueOnce({ success: true, data: { id: 'q-new', ...createPayload } })

    const created = await quizzesApi.create('course-1', 'module-1', createPayload)
    expect(mockedApiRequest).toHaveBeenCalledWith(
      'post',
      '/courses/course-1/modules/module-1/quizzes',
      createPayload
    )
    expect(created.id).toBe('q-new')

    const updatePayload = { title: 'Updated Quiz' }
    mockedApiRequest.mockResolvedValueOnce({ success: true, data: { id: 'q-new', ...updatePayload } })

    const updated = await quizzesApi.update('q-new', updatePayload)
    expect(mockedApiRequest).toHaveBeenCalledWith('put', '/quizzes/q-new', updatePayload)
    expect(updated.title).toBe('Updated Quiz')

    mockedApiRequest.mockResolvedValueOnce({ success: true, message: 'deleted' })
    const del = await quizzesApi.delete('q-new')
    expect(mockedApiRequest).toHaveBeenCalledWith('delete', '/quizzes/q-new')
    expect(del.success).toBe(true)
  })
})
