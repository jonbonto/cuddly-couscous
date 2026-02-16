import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/api-client', () => ({ apiRequest: vi.fn() }))
vi.mock('@/lib/api/courses', () => ({ coursesApi: { getById: vi.fn() } }))

import { apiRequest } from '@/lib/api-client'
import { coursesApi } from '@/lib/api/courses'
import { enrollmentsApi } from './enrollments'

const mockedApiRequest = vi.mocked(apiRequest)
const mockedGetById = vi.mocked(coursesApi.getById)

describe('enrollmentsApi.list', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns enrollments when backend omits nested course', async () => {
    const paginated = {
      data: [
        { id: 'enr-1', user_id: 'u1', course_id: 'c1', enrolled_at: '2026-01-01', status: 'active' },
      ],
      pagination: { total: 1, limit: 10, offset: 0, hasNext: false },
    }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: paginated } as any)

    const result = await enrollmentsApi.list()

    // enrollmentsApi.list returns ApiResponse<PaginatedResponse<Enrollment>>
    expect(result.data!.data).toHaveLength(1)
    expect(result.data!.data[0].course).toBeUndefined()
  })

  it('enriches enrollments with course details when includeCourse=true', async () => {
    const paginated = {
      data: [
        { id: 'enr-1', user_id: 'u1', course_id: 'c1', enrolled_at: '2026-01-01', status: 'active' },
        { id: 'enr-2', user_id: 'u1', course_id: 'c2', enrolled_at: '2026-01-02', status: 'active' },
      ],
      pagination: { total: 2, limit: 10, offset: 0, hasNext: false },
    }

    const course1 = { id: 'c1', title: 'Course 1', status: 'published' }
    const course2 = { id: 'c2', title: 'Course 2', status: 'published' }

    mockedApiRequest.mockResolvedValueOnce({ success: true, data: paginated } as any)
    mockedGetById.mockResolvedValueOnce(course1 as any)
    mockedGetById.mockResolvedValueOnce(course2 as any)

    const result = await enrollmentsApi.list({ includeCourse: true })

    expect(mockedGetById).toHaveBeenCalledTimes(2)
    expect(result.data!.data[0].course).toMatchObject(course1)
    expect(result.data!.data[1].course).toMatchObject(course2)
  })
})
