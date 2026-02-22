import { apiRequest } from '@/lib/api-client'
import type { QuizAttempt, QuizDetail } from '@/types/api'

export interface QuizAnswerSubmission {
  question_id: string
  selected_option_ids?: string[]
  short_answer?: string
  boolean_answer?: boolean
}

export interface SubmitAttemptRequest {
  answers: QuizAnswerSubmission[]
  time_spent_seconds?: number
  auto_submitted?: boolean
}

export interface SubmitAttemptResponse {
  attempt: QuizAttempt
  score: number
  passed: boolean
  correct_answers: number
  total_questions: number
}

export const quizzesApi = {
  /** Fetches quiz detail including questions and attempt metadata. */
  getQuiz: async (quizId: string): Promise<QuizDetail> => {
    const response = await apiRequest<QuizDetail>('get', `/quizzes/${quizId}`)
    return response.data!
  },

  /** Starts a new attempt for a quiz. */
  startAttempt: async (quizId: string): Promise<QuizAttempt> => {
    const response = await apiRequest<QuizAttempt>('post', `/quizzes/${quizId}/attempts`)
    return response.data!
  },

  /** Submits attempt answers and returns grading result. */
  submitAttempt: async (
    quizId: string,
    attemptId: string,
    payload: SubmitAttemptRequest
  ): Promise<SubmitAttemptResponse> => {
    const response = await apiRequest<SubmitAttemptResponse>(
      'post',
      `/quizzes/${quizId}/attempts/${attemptId}/submit`,
      payload
    )
    return response.data!
  },

  /** Create a new quiz under a module */
  create: async (courseId: string, moduleId: string, payload: any): Promise<any> => {
    const response = await apiRequest<any>(
      'post',
      `/courses/${courseId}/modules/${moduleId}/quizzes`,
      payload
    )
    return response.data!
  },

  /** Update an existing quiz */
  update: async (quizId: string, payload: any): Promise<any> => {
    const response = await apiRequest<any>('put', `/quizzes/${quizId}`, payload)
    return response.data!
  },

  /** Delete a quiz */
  delete: async (quizId: string) => {
    return apiRequest('delete', `/quizzes/${quizId}`)
  },
}
