import { describe, expect, it } from 'vitest'
import { POST } from '@/app/api/lessons/[lessonId]/captions/upload/route'

describe('caption upload flow', () => {
  it('uploads valid VTT and returns ready status', async () => {
    const file = new File(['WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nHello'], 'manual.vtt', {
      type: 'text/vtt',
    })

    const formData = new FormData()
    formData.set('file', file)

    const response = await POST(
      new Request('http://localhost/api/lessons/lesson-1/captions/upload', {
        method: 'POST',
        body: formData,
      }),
      { params: { lessonId: 'lesson-1' } }
    )

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.status).toBe('ready')
  })
})
