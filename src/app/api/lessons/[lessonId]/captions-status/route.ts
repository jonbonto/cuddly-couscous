import { NextResponse } from 'next/server'
import { getCaptionStatusRecord } from '@/lib/captions/status-store'

export async function GET(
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

  const statusRecord = getCaptionStatusRecord(lessonId)
  if (!statusRecord) {
    return NextResponse.json(
      { error: 'NotFoundError', message: 'Caption status not found for lesson' },
      { status: 404 }
    )
  }

  return NextResponse.json(statusRecord)
}
