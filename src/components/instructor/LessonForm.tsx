'use client'

import React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type CaptionStatus = 'pending' | 'ready' | 'failed'

interface CaptionStatusResponse {
  status: CaptionStatus
  generation_timestamp?: string
  error_reason?: string
  transcript_text?: string
  captions_url?: string
}

interface LessonFormProps {
  lessonId: string
  lessonTitle: string
}

const POLLING_INTERVAL_MS = 2_000

/**
 * Lesson editing surface with caption generation status and controls.
 * @remarks Announces status changes via aria-live for assistive technologies.
 */
export function LessonForm({ lessonId, lessonTitle }: LessonFormProps) {
  const [captionStatus, setCaptionStatus] = useState<CaptionStatusResponse | null>(null)
  const [isLoadingStatus, setIsLoadingStatus] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const previousStatus = useRef<CaptionStatus | null>(null)

  useEffect(() => {
    let mounted = true

    const fetchStatus = async () => {
      try {
        const response = await fetch(`/api/lessons/${lessonId}/captions-status`, { cache: 'no-store' })
        if (!mounted) return

        if (response.status === 404) {
          setCaptionStatus({ status: 'pending' })
          return
        }

        const payload = (await response.json()) as CaptionStatusResponse
        setCaptionStatus(payload)
      } finally {
        if (mounted) {
          setIsLoadingStatus(false)
        }
      }
    }

    void fetchStatus()

    const poll = setInterval(() => {
      if (captionStatus?.status === 'pending' || captionStatus === null) {
        void fetchStatus()
      }
    }, POLLING_INTERVAL_MS)

    return () => {
      mounted = false
      clearInterval(poll)
    }
  }, [lessonId, captionStatus])

  const liveAnnouncement = useMemo(() => {
    if (!captionStatus) {
      return 'Loading caption status...'
    }

    if (previousStatus.current === captionStatus.status) {
      return ''
    }

    previousStatus.current = captionStatus.status

    if (captionStatus.status === 'pending') {
      return 'Captions being generated...'
    }

    if (captionStatus.status === 'ready') {
      return 'Captions ready'
    }

    return 'Caption generation failed'
  }, [captionStatus])

  const requestRegeneration = async () => {
    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/lessons/${lessonId}/captions/regenerate`, {
        method: 'POST',
      })

      if (response.status === 202) {
        setCaptionStatus({ status: 'pending' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const uploadCaptions = async (file: File) => {
    setUploadError(null)

    const isSupported = file.name.endsWith('.vtt') || file.name.endsWith('.srt')
    if (!isSupported) {
      setUploadError('Only .vtt and .srt files are supported')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Caption file must be <= 5MB')
      return
    }

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.set('file', file)

      const response = await fetch(`/api/lessons/${lessonId}/captions/upload`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        setUploadError('Caption upload failed')
        return
      }

      const payload = (await response.json()) as {
        status: CaptionStatus
        captions_generated_at?: string
        transcript_text?: string
        captions_url?: string
      }

      setCaptionStatus({
        status: payload.status,
        generation_timestamp: payload.captions_generated_at,
        transcript_text: payload.transcript_text,
        captions_url: payload.captions_url,
      })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{lessonTitle}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div aria-live="polite" aria-atomic="true" role="status" className="text-sm text-muted-foreground">
          {liveAnnouncement}
        </div>
        <p className="text-xs text-muted-foreground">Sync target: ±100ms from spoken audio</p>

        {isLoadingStatus ? <p className="text-sm text-muted-foreground">Loading caption status...</p> : null}

        {captionStatus?.status === 'pending' ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Generating captions...</p>
            <Button type="button" disabled>
              Regenerate
            </Button>
          </div>
        ) : null}

        {captionStatus?.status === 'ready' ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Captions ready</p>
            {captionStatus.generation_timestamp ? (
              <p className="text-xs text-muted-foreground">
                Generated at {new Date(captionStatus.generation_timestamp).toLocaleString()}
              </p>
            ) : null}
            {captionStatus.captions_url ? (
              <a className="text-sm text-primary underline" href={captionStatus.captions_url} download>
                Download SRT
              </a>
            ) : null}
            <Button type="button" onClick={() => void requestRegeneration()} disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Regenerate'}
            </Button>
          </div>
        ) : null}

        {captionStatus?.status === 'failed' ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-destructive">Caption generation failed</p>
            {captionStatus.error_reason ? (
              <p className="text-xs text-muted-foreground">{captionStatus.error_reason}</p>
            ) : null}
            <Button type="button" onClick={() => void requestRegeneration()} disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Retry'}
            </Button>
          </div>
        ) : null}

        <div className="space-y-2 border-t pt-4">
          <p className="text-sm font-medium">Manual caption upload</p>
          <input
            type="file"
            accept=".vtt,.srt"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) {
                void uploadCaptions(file)
              }
            }}
          />
          {isUploading ? <p className="text-xs text-muted-foreground">Uploading captions...</p> : null}
          {uploadError ? <p className="text-xs text-destructive">{uploadError}</p> : null}
        </div>
      </CardContent>
    </Card>
  )
}
