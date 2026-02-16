import { NextResponse } from 'next/server'
import { buildCaptionObjectKey, getCaptionStorageConfig } from '@/lib/captions/storage-config'
import {
  extractTranscriptFromCaption,
  isSupportedCaptionFilename,
  isValidCaptionPayload,
  MAX_CAPTION_UPLOAD_SIZE_BYTES,
  normalizeToWebVtt,
} from '@/lib/captions/parsing'
import { setCaptionJobRunning, upsertCaptionStatusRecord } from '@/lib/captions/status-store'

export async function POST(
  request: Request,
  context: { params: { lessonId: string } }
): Promise<NextResponse> {
  const lessonId = context.params.lessonId
  if (!lessonId) {
    return NextResponse.json(
      { error: 'ValidationError', message: 'lessonId is required' },
      { status: 400 }
    )
  }

  const formData = await request.formData()
  const file = formData.get('file')

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: 'ValidationError', message: 'file is required' },
      { status: 400 }
    )
  }

  if (!isSupportedCaptionFilename(file.name)) {
    return NextResponse.json(
      { error: 'ValidationError', message: 'Only .vtt and .srt files are supported' },
      { status: 400 }
    )
  }

  if (file.size > MAX_CAPTION_UPLOAD_SIZE_BYTES) {
    return NextResponse.json(
      { error: 'ValidationError', message: 'Caption file must be <= 5MB' },
      { status: 400 }
    )
  }

  const rawContent = await file.text()
  if (!isValidCaptionPayload(file.name, rawContent)) {
    return NextResponse.json(
      { error: 'ValidationError', message: 'Invalid caption format content' },
      { status: 400 }
    )
  }

  const webVtt = normalizeToWebVtt(file.name, rawContent)
  const transcriptText = extractTranscriptFromCaption(file.name, webVtt)

  const storageConfig = getCaptionStorageConfig()
  const objectKey = buildCaptionObjectKey(lessonId)
  const captionsUrl = `https://signed-s3.local/${storageConfig.bucketName}/${objectKey}`

  upsertCaptionStatusRecord(lessonId, {
    status: 'ready',
    captions_url: captionsUrl,
    transcript_text: transcriptText,
    generation_timestamp: new Date().toISOString(),
  })
  setCaptionJobRunning(lessonId, false)

  return NextResponse.json({
    captions_url: captionsUrl,
    status: 'ready',
    captions_generated_at: new Date().toISOString(),
    transcript_text: transcriptText,
  })
}
