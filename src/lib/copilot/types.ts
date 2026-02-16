export type CaptionStatus = 'pending' | 'ready' | 'failed'

export type CaptionErrorCode =
  | 'SDK_NOT_CONFIGURED'
  | 'TIMEOUT'
  | 'MALFORMED_RESPONSE'
  | 'NO_AUDIO'
  | 'UNKNOWN'

export interface CaptionError {
  code: CaptionErrorCode
  message: string
  retryable: boolean
}

export type CaptionGenerationResult =
  | {
      status: 'ready'
      webVtt: string
      transcriptText: string
    }
  | {
      status: 'failed'
      error: CaptionError
    }

export interface CaptionJobPayload {
  lessonId: string
  videoUrl: string
  instructorId: string
  attempt: number
}

export interface GenerateCaptionsOptions {
  timeoutMs?: number
  model?: string
}
