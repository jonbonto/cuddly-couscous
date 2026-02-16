import { beforeEach, describe, expect, it } from 'vitest'
import { GET } from '@/app/api/lessons/[lessonId]/captions-status/route'
import { resetCaptionStore, upsertCaptionStatusRecord } from '@/lib/captions/status-store'

describe('GET /api/lessons/{lessonId}/captions-status', () => {
  beforeEach(() => {
    resetCaptionStore()
  })

  it('returns current caption status for lesson', async () => {
    upsertCaptionStatusRecord('lesson-1', {
      status: 'ready',
      generation_timestamp: '2026-02-16T00:00:00.000Z',
      transcript_text: 'hello world',
      captions_url: 'https://signed.example/lesson-1.vtt',
    })

    const response = await GET(new Request('http://localhost/api'), {
      params: { lessonId: 'lesson-1' },
    })

    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.status).toBe('ready')
    expect(body.transcript_text).toBe('hello world')
  })

  it('returns 404 when lesson status does not exist', async () => {
    const response = await GET(new Request('http://localhost/api'), {
      params: { lessonId: 'missing-lesson' },
    })

    expect(response.status).toBe(404)
  })
})
