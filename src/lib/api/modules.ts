import { apiRequest } from '@/lib/api-client'
import type { Module } from '@/types/api'

export const modulesApi = {
  /** List modules for a course */
  listByCourse: async (courseId: string): Promise<Module[]> => {
    const response = await apiRequest<Module[]>('get', `/courses/${courseId}/modules`)
    return response.data ?? []
  },

  /** Create a module under a course */
  create: async (courseId: string, payload: { title: string; order?: number }): Promise<Module> => {
    const response = await apiRequest<Module>('post', `/courses/${courseId}/modules`, payload)
    return response.data!
  },

  /** Update an existing module */
  update: async (moduleId: string, payload: Partial<Module>): Promise<Module> => {
    const response = await apiRequest<Module>('put', `/modules/${moduleId}`, payload)
    return response.data!
  },

  /** Delete a module */
  delete: async (moduleId: string) => {
    return apiRequest('delete', `/modules/${moduleId}`)
  },
}
