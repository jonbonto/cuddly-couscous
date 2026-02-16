import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { isCaptionJobRunning, setCaptionJobRunning, upsertCaptionStatusRecord } from '@/lib/captions/status-store'

export async function POST(
  _request: Request,
  context: { params: { lessonId: string } }
): Promise<NextResponse> {
  const lessonId = context.params.lessonId
  if (!lessonId) {
    return NextResponse.json(
      { error: 'ValidationError', message: 'lessonId is required' },
      { status: 400 }
    )
  }

  if (isCaptionJobRunning(lessonId)) {
    return NextResponse.json(
      { error: 'ConflictError', message: 'Caption generation already in progress' },
      { status: 409 }
    )
  }

  setCaptionJobRunning(lessonId, true)
  upsertCaptionStatusRecord(lessonId, {
    status: 'pending',
    generation_timestamp: new Date().toISOString(),
  })

  return NextResponse.json(
    {
      jobId: randomUUID(),
      status: 'pending',
    },
    { status: 202 }
  )
}
