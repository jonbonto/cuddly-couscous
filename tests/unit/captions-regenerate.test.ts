import { beforeEach, describe, expect, it } from 'vitest'
import { POST } from '@/app/api/lessons/[lessonId]/captions/regenerate/route'
import { resetCaptionStore } from '@/lib/captions/status-store'

describe('POST /api/lessons/{lessonId}/captions/regenerate', () => {
  beforeEach(() => {
    resetCaptionStore()
  })

  it('queues new caption generation job', async () => {
    const response = await POST(new Request('http://localhost/api', { method: 'POST' }), {
      params: { lessonId: 'lesson-1' },
    })

    expect(response.status).toBe(202)

    const body = await response.json()
    expect(body.status).toBe('pending')
    expect(typeof body.jobId).toBe('string')
  })

  it('returns 409 when a job is already running', async () => {
    await POST(new Request('http://localhost/api', { method: 'POST' }), {
      params: { lessonId: 'lesson-2' },
    })

    const conflictResponse = await POST(new Request('http://localhost/api', { method: 'POST' }), {
      params: { lessonId: 'lesson-2' },
    })

    expect(conflictResponse.status).toBe(409)
  })
})
