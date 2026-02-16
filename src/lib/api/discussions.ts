import { apiRequest } from '@/lib/api-client'
import type { Comment, Discussion, PaginatedResponse } from '@/types/api'

export interface CreateDiscussionRequest {
  title: string
  content: string
}

export interface CreateCommentRequest {
  content: string
  parent_id?: string
}

export const discussionsApi = {
  /** Lists course discussions with pagination options. */
  listDiscussions: async (
    courseId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<PaginatedResponse<Discussion>> => {
    const query = new URLSearchParams()
    if (params?.limit) query.set('limit', String(params.limit))
    if (params?.offset) query.set('offset', String(params.offset))
    const suffix = query.toString() ? `?${query.toString()}` : ''
    return apiRequest<Discussion[]>('get', `/courses/${courseId}/discussions${suffix}`)
  },

  /** Creates a new discussion thread in a course. */
  createDiscussion: async (courseId: string, payload: CreateDiscussionRequest): Promise<Discussion> => {
    const response = await apiRequest<Discussion>('post', `/courses/${courseId}/discussions`, payload)
    return response.data!
  },

  /** Fetches a discussion thread by identifier. */
  getDiscussion: async (discussionId: string): Promise<Discussion> => {
    const response = await apiRequest<Discussion>('get', `/discussions/${discussionId}`)
    return response.data!
  },

  /** Adds a comment to a discussion thread. */
  createComment: async (discussionId: string, payload: CreateCommentRequest): Promise<Comment> => {
    const response = await apiRequest<Comment>('post', `/discussions/${discussionId}/comments`, payload)
    return response.data!
  },

  /** Closes a discussion thread for new comments. */
  closeDiscussion: async (discussionId: string): Promise<Discussion> => {
    const response = await apiRequest<Discussion>('post', `/discussions/${discussionId}/close`)
    return response.data!
  },
}
