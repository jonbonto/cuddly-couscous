import { generateCaptions } from '@/lib/copilot/captions'
import type { CaptionError, CaptionGenerationResult, CaptionJobPayload } from '@/lib/copilot/types'

export const CAPTION_GENERATOR_JOB_TYPE = 'caption-generator'
export const CAPTION_JOB_TIMEOUT_MS = Number(process.env.CAPTION_JOB_TIMEOUT ?? '120000')
export const CAPTION_JOB_MAX_ATTEMPTS = 3

export interface LessonSnapshot {
  id: string
  instructorId: string
}

export interface CaptionUploadInput {
  lessonId: string
  objectKey: string
  webVtt: string
}

export interface CaptionUpdateInput {
  lessonId: string
  captionsStatus: 'ready' | 'failed'
  captionsUrl?: string
  transcriptText?: string
  captionsGeneratedAt?: string
  captionsFailedReason?: string
}

export interface CaptionJobDependencies {
  fetchLessonById: (lessonId: string) => Promise<LessonSnapshot | null>
  uploadCaptions: (input: CaptionUploadInput) => Promise<{ captionsUrl: string }>
  updateLessonCaptions: (input: CaptionUpdateInput) => Promise<void>
  notifyInstructor: (input: { instructorId: string; lessonId: string; status: 'ready' | 'failed' }) => Promise<void>
  queueRetry: (payload: CaptionJobPayload, delayMs: number) => Promise<void>
  generateCaptionsFn?: (videoUrl: string, lessonId: string) => Promise<CaptionGenerationResult>
  now?: () => Date
}

export interface CaptionJobRunResult {
  status: 'ready' | 'failed' | 'retrying'
  attempt: number
  delayMs?: number
  error?: string
}

export interface RegisteredCaptionGeneratorJob {
  type: typeof CAPTION_GENERATOR_JOB_TYPE
  timeoutMs: number
  maxAttempts: number
  handle: (payload: CaptionJobPayload, deps: CaptionJobDependencies) => Promise<CaptionJobRunResult>
}

/**
 * Processes a caption generation job.
 * @remarks Retry delay uses `2^(attempt-1) * 1000` ms. Successful captions are uploaded to `lessons/{lessonId}/captions.vtt` and expected to be served via 24h signed URL.
 */
export async function processCaptionGeneratorJob(
  payload: CaptionJobPayload,
  deps: CaptionJobDependencies
): Promise<CaptionJobRunResult> {
  const lesson = await deps.fetchLessonById(payload.lessonId)
  if (!lesson) {
    return {
      status: 'failed',
      attempt: payload.attempt,
      error: `Lesson not found: ${payload.lessonId}`,
    }
  }

  const generate = deps.generateCaptionsFn ?? generateCaptions
  const generationResult = await withTimeout(
    toGenerationResult(generate(payload.videoUrl, payload.lessonId)),
    CAPTION_JOB_TIMEOUT_MS
  )

  if (generationResult.status === 'ready') {
    const objectKey = buildCaptionObjectKey(payload.lessonId)
    const uploadResult = await deps.uploadCaptions({
      lessonId: payload.lessonId,
      objectKey,
      webVtt: generationResult.webVtt,
    })

    await deps.updateLessonCaptions({
      lessonId: payload.lessonId,
      captionsStatus: 'ready',
      captionsUrl: uploadResult.captionsUrl,
      transcriptText: generationResult.transcriptText,
      captionsGeneratedAt: (deps.now?.() ?? new Date()).toISOString(),
      captionsFailedReason: undefined,
    })

    await deps.notifyInstructor({
      instructorId: lesson.instructorId,
      lessonId: payload.lessonId,
      status: 'ready',
    })

    return {
      status: 'ready',
      attempt: payload.attempt,
    }
  }

  return handleFailedGeneration(payload, lesson.instructorId, generationResult.error, deps)
}

/** Registers the caption job type and executable handler. */
export function registerCaptionGeneratorJob(): RegisteredCaptionGeneratorJob {
  return {
    type: CAPTION_GENERATOR_JOB_TYPE,
    timeoutMs: CAPTION_JOB_TIMEOUT_MS,
    maxAttempts: CAPTION_JOB_MAX_ATTEMPTS,
    handle: processCaptionGeneratorJob,
  }
}

function buildCaptionObjectKey(lessonId: string): string {
  return `lessons/${lessonId}/captions.vtt`
}

function calculateRetryDelayMs(attempt: number): number {
  return 2 ** Math.max(attempt - 1, 0) * 1000
}

async function handleFailedGeneration(
  payload: CaptionJobPayload,
  instructorId: string,
  error: CaptionError,
  deps: CaptionJobDependencies
): Promise<CaptionJobRunResult> {
  if (error.retryable && payload.attempt < CAPTION_JOB_MAX_ATTEMPTS) {
    const nextAttempt = payload.attempt + 1
    const delayMs = calculateRetryDelayMs(nextAttempt)

    await deps.queueRetry(
      {
        ...payload,
        attempt: nextAttempt,
      },
      delayMs
    )

    return {
      status: 'retrying',
      attempt: payload.attempt,
      delayMs,
      error: error.message,
    }
  }

  await deps.updateLessonCaptions({
    lessonId: payload.lessonId,
    captionsStatus: 'failed',
    captionsFailedReason: error.message,
  })

  await deps.notifyInstructor({
    instructorId,
    lessonId: payload.lessonId,
    status: 'failed',
  })

  return {
    status: 'failed',
    attempt: payload.attempt,
    error: error.message,
  }
}

async function withTimeout(
  promise: Promise<CaptionGenerationResult>,
  timeoutMs: number
): Promise<CaptionGenerationResult> {
  return Promise.race([
    promise,
    new Promise<CaptionGenerationResult>((resolve) => {
      const timer = setTimeout(() => {
        resolve({
          status: 'failed',
          error: {
            code: 'TIMEOUT',
            message: 'Caption generation exceeded 120 seconds.',
            retryable: true,
          },
        })
      }, timeoutMs)

      timer.unref?.()
    }),
  ])
}

async function toGenerationResult(promise: Promise<CaptionGenerationResult>): Promise<CaptionGenerationResult> {
  try {
    return await promise
  } catch (error: unknown) {
    return {
      status: 'failed',
      error: {
        code: 'UNKNOWN',
        message: error instanceof Error ? error.message : 'Unknown caption generation failure.',
        retryable: true,
      },
    }
  }
}
