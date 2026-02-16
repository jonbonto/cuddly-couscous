import { apiRequest } from '@/lib/api-client'
import type { Assignment, Submission } from '@/types/api'

export interface SubmitAssignmentRequest {
  content?: string
  file_url?: string
}

export const assignmentsApi = {
  /** Fetches assignment details by identifier. */
  getAssignment: async (assignmentId: string): Promise<Assignment> => {
    const response = await apiRequest<Assignment>('get', `/assignments/${assignmentId}`)
    return response.data!
  },

  /** Submits assignment content or file reference for grading. */
  submitAssignment: async (
    assignmentId: string,
    payload: SubmitAssignmentRequest
  ): Promise<Submission> => {
    const response = await apiRequest<Submission>('post', `/assignments/${assignmentId}/submit`, payload)
    return response.data!
  },

  /** Lists submissions for a given assignment. */
  listSubmissions: async (assignmentId: string): Promise<Submission[]> => {
    const response = await apiRequest<Submission[]>('get', `/assignments/${assignmentId}/submissions`)
    return response.data ?? []
  },
}
