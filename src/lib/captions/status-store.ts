export type CaptionGenerationStatus = 'pending' | 'ready' | 'failed'

export interface CaptionStatusRecord {
  status: CaptionGenerationStatus
  generation_timestamp?: string
  error_reason?: string
  transcript_text?: string
  captions_url?: string
}

const statusByLesson = new Map<string, CaptionStatusRecord>()
const runningJobsByLesson = new Set<string>()

export function getCaptionStatusRecord(lessonId: string): CaptionStatusRecord | null {
  return statusByLesson.get(lessonId) ?? null
}

export function upsertCaptionStatusRecord(lessonId: string, record: CaptionStatusRecord): void {
  statusByLesson.set(lessonId, record)
}

export function setCaptionJobRunning(lessonId: string, isRunning: boolean): void {
  if (isRunning) {
    runningJobsByLesson.add(lessonId)
    return
  }

  runningJobsByLesson.delete(lessonId)
}

export function isCaptionJobRunning(lessonId: string): boolean {
  return runningJobsByLesson.has(lessonId)
}

export function resetCaptionStore(): void {
  statusByLesson.clear()
  runningJobsByLesson.clear()
}
