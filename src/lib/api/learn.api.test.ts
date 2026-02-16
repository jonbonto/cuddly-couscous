import { beforeEach, describe, expect, it, vi } from 'vitest'
import { learnApi } from './learn'

vi.mock('@/lib/api-client', () => ({
  apiRequest: vi.fn(),
}))

import { apiRequest } from '@/lib/api-client'

const mockedApiRequest = vi.mocked(apiRequest)

describe('learnApi.getLesson caption contract', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns caption fields when backend provides them', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      success: true,
      data: {
        id: 'lesson-1',
        module_id: 'module-1',
        title: 'Lesson With Captions',
        type: 'video',
        captions_url: 'https://signed.example/lesson-1.vtt',
        transcript_text: 'Hello from transcript',
        captions_status: 'ready',
        captions_generated_at: '2026-02-16T00:00:00Z',
        captions_failed_reason: null,
        order: 1,
        created_at: '2026-02-01T00:00:00Z',
      },
    })

    const lesson = await learnApi.getLesson('lesson-1')

    expect(mockedApiRequest).toHaveBeenCalledWith('get', '/lessons/lesson-1')
    expect(lesson.captions_url).toBe('https://signed.example/lesson-1.vtt')
    expect(lesson.transcript_text).toBe('Hello from transcript')
    expect(lesson.captions_status).toBe('ready')
    expect(lesson.captions_generated_at).toBe('2026-02-16T00:00:00Z')
  })
})
