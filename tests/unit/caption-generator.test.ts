import { describe, expect, it } from 'vitest'
import { extractTranscriptFromWebVtt, extractWebVttFromResponse } from '@/lib/copilot/captions'
import {
  processCaptionGeneratorJob,
  type CaptionJobDependencies,
  CAPTION_JOB_MAX_ATTEMPTS,
} from '@/lib/jobs/caption-generator'
import type { CaptionJobPayload } from '@/lib/copilot/types'

describe('caption generator utilities', () => {
  it('extracts WebVTT from fenced markdown blocks', () => {
    const response = [
      '```vtt',
      'WEBVTT',
      '',
      '00:00:00.000 --> 00:00:01.500',
      'Hello world',
      '```',
    ].join('\n')

    const result = extractWebVttFromResponse(response)

    expect(result).toContain('WEBVTT')
    expect(result).toContain('Hello world')
  })

  it('returns null when WebVTT header is missing', () => {
    const response = 'Here are captions without header.'

    expect(extractWebVttFromResponse(response)).toBeNull()
  })

  it('extracts plain transcript text from WebVTT', () => {
    const webVtt = [
      'WEBVTT',
      '',
      '00:00:00.000 --> 00:00:01.500',
      'Hello world',
      '',
      '00:00:01.500 --> 00:00:03.000',
      'How are you?',
    ].join('\n')

    const transcript = extractTranscriptFromWebVtt(webVtt)

    expect(transcript).toBe('Hello world How are you?')
  })
})

describe('caption generator job handler', () => {
  it('marks lesson ready and uploads captions on success', async () => {
    const payload: CaptionJobPayload = {
      lessonId: 'lesson-1',
      videoUrl: 'https://example.com/video.mp4',
      instructorId: 'instructor-1',
      attempt: 1,
    }

    let uploadedKey = ''
    let updatedStatus = ''

    const deps = createDeps({
      generateCaptionsFn: async () => ({
        status: 'ready',
        webVtt: 'WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nHello',
        transcriptText: 'Hello',
      }),
      uploadCaptions: async (input) => {
        uploadedKey = input.objectKey
        return { captionsUrl: 'https://signed.example/captions.vtt' }
      },
      updateLessonCaptions: async (input) => {
        updatedStatus = input.captionsStatus
      },
    })

    const result = await processCaptionGeneratorJob(payload, deps)

    expect(result.status).toBe('ready')
    expect(uploadedKey).toBe('lessons/lesson-1/captions.vtt')
    expect(updatedStatus).toBe('ready')
  })

  it('queues retry for retryable failures before max attempts', async () => {
    const payload: CaptionJobPayload = {
      lessonId: 'lesson-2',
      videoUrl: 'https://example.com/video.mp4',
      instructorId: 'instructor-2',
      attempt: 1,
    }

    let queuedAttempt = 0
    let queuedDelayMs = 0

    const deps = createDeps({
      generateCaptionsFn: async () => ({
        status: 'failed',
        error: {
          code: 'TIMEOUT',
          message: 'Timed out',
          retryable: true,
        },
      }),
      queueRetry: async (nextPayload, delayMs) => {
        queuedAttempt = nextPayload.attempt
        queuedDelayMs = delayMs
      },
    })

    const result = await processCaptionGeneratorJob(payload, deps)

    expect(result.status).toBe('retrying')
    expect(queuedAttempt).toBe(2)
    expect(queuedDelayMs).toBe(2_000)
  })

  it('marks lesson failed when max attempts are exhausted', async () => {
    const payload: CaptionJobPayload = {
      lessonId: 'lesson-3',
      videoUrl: 'https://example.com/video.mp4',
      instructorId: 'instructor-3',
      attempt: CAPTION_JOB_MAX_ATTEMPTS,
    }

    let failedReason = ''
    let queued = false

    const deps = createDeps({
      generateCaptionsFn: async () => ({
        status: 'failed',
        error: {
          code: 'TIMEOUT',
          message: 'Timed out',
          retryable: true,
        },
      }),
      updateLessonCaptions: async (input) => {
        failedReason = input.captionsFailedReason ?? ''
      },
      queueRetry: async () => {
        queued = true
      },
    })

    const result = await processCaptionGeneratorJob(payload, deps)

    expect(result.status).toBe('failed')
    expect(failedReason).toBe('Timed out')
    expect(queued).toBe(false)
  })
})

function createDeps(overrides: Partial<CaptionJobDependencies> = {}): CaptionJobDependencies {
  return {
    fetchLessonById: async (lessonId) => ({ id: lessonId, instructorId: 'instructor-default' }),
    uploadCaptions: async () => ({ captionsUrl: 'https://signed.example/default.vtt' }),
    updateLessonCaptions: async () => undefined,
    notifyInstructor: async () => undefined,
    queueRetry: async () => undefined,
    generateCaptionsFn: async () => ({
      status: 'failed',
      error: {
        code: 'UNKNOWN',
        message: 'Default failure',
        retryable: false,
      },
    }),
    now: () => new Date('2026-02-16T00:00:00.000Z'),
    ...overrides,
  }
}
