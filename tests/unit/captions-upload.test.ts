import { beforeEach, describe, expect, it } from 'vitest'
import { POST } from '@/app/api/lessons/[lessonId]/captions/upload/route'
import { getCaptionStatusRecord, resetCaptionStore } from '@/lib/captions/status-store'

describe('POST /api/lessons/{lessonId}/captions/upload', () => {
  beforeEach(() => {
    resetCaptionStore()
  })

  it('accepts valid VTT upload and stores ready status', async () => {
    const file = new File(
      ['WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nHello world'],
      'captions.vtt',
      {
        type: 'text/vtt',
      }
    )

    const formData = new FormData()
    formData.set('file', file)

    const request = new Request('http://localhost/api', {
      method: 'POST',
      body: formData,
    })

    const response = await POST(request, {
      params: { lessonId: 'lesson-1' },
    })

    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.status).toBe('ready')
    expect(body.captions_url).toContain('lesson-1/captions.vtt')

    const status = getCaptionStatusRecord('lesson-1')
    expect(status?.status).toBe('ready')
  })

  it('rejects unsupported extension', async () => {
    const file = new File(['invalid'], 'captions.txt', { type: 'text/plain' })
    const formData = new FormData()
    formData.set('file', file)

    const response = await POST(
      new Request('http://localhost/api', {
        method: 'POST',
        body: formData,
      }),
      {
        params: { lessonId: 'lesson-2' },
      }
    )

    expect(response.status).toBe(400)
  })
})
