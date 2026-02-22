import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/lib/api-client', () => ({ apiRequest: vi.fn() }))

import { apiRequest } from '@/lib/api-client'
import { modulesApi } from './modules'

const mockedApiRequest = vi.mocked(apiRequest)

describe('modulesApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should list modules for a course', async () => {
    mockedApiRequest.mockResolvedValueOnce({ success: true, data: [ { id: 'm1', course_id: 'c1', title: 'Module 1', order: 1, lessons: [] } ] })

    const result = await modulesApi.listByCourse('c1')

    expect(mockedApiRequest).toHaveBeenCalledWith('get', '/courses/c1/modules')
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('m1')
  })

  it('should create a module', async () => {
    const payload = { title: 'New Module', order: 2 }
    mockedApiRequest.mockResolvedValueOnce({ success: true, data: { id: 'm2', course_id: 'c1', title: payload.title, order: payload.order, lessons: [] } })

    const result = await modulesApi.create('c1', payload)

    expect(mockedApiRequest).toHaveBeenCalledWith('post', '/courses/c1/modules', payload)
    expect(result.title).toBe('New Module')
  })

  it('should update a module', async () => {
    const payload = { title: 'Updated' }
    mockedApiRequest.mockResolvedValueOnce({ success: true, data: { id: 'm1', course_id: 'c1', title: 'Updated', order: 1, lessons: [] } })

    const result = await modulesApi.update('m1', payload)

    expect(mockedApiRequest).toHaveBeenCalledWith('put', '/modules/m1', payload)
    expect(result.title).toBe('Updated')
  })

  it('should delete a module', async () => {
    mockedApiRequest.mockResolvedValueOnce({ success: true, message: 'deleted' })

    const result = await modulesApi.delete('m1')

    expect(mockedApiRequest).toHaveBeenCalledWith('delete', '/modules/m1')
    expect(result.success).toBe(true)
  })
})