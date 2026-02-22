'use client'

import React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { apiRequest } from '@/lib/api-client'
import { learnApi } from '@/lib/api/learn'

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

  // Lesson editable fields
  const [lessonLoaded, setLessonLoaded] = useState(false)
  const [title, setTitle] = useState<string>(lessonTitle ?? '')
  const [type, setType] = useState<'video' | 'text' | 'file' | 'external_link'>('text')
  const [content, setContent] = useState<string>('')
  const [videoUrl, setVideoUrl] = useState<string>('')
  const [fileUrl, setFileUrl] = useState<string>('')
  const [duration, setDuration] = useState<number | undefined>(undefined)
  const [order, setOrder] = useState<number | undefined>(undefined)
  const [isSavingLesson, setIsSavingLesson] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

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

    // void fetchStatus()

    // const poll = setInterval(() => {
    //   if (captionStatus?.status === 'pending' || captionStatus === null) {
    //     void fetchStatus()
    //   }
    // }, POLLING_INTERVAL_MS)

    return () => {
      mounted = false
      // clearInterval(poll)
    }
  }, [lessonId, captionStatus])

  // Load lesson details to populate editable fields
  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const l = await learnApi.getLesson(lessonId)
        if (!mounted) return
        setTitle(l.title ?? '')
        setType((l.type as any) ?? 'text')
        setContent(l.content ?? '')
        setVideoUrl(l.video_url ?? '')
        setFileUrl(l.file_url ?? '')
        setDuration(typeof l.duration === 'number' ? l.duration : undefined)
        setOrder(typeof l.order === 'number' ? l.order : undefined)
      } catch (err) {
        console.warn('Failed to load lesson', err)
      } finally {
        if (mounted) setLessonLoaded(true)
      }
    }

    void load()
    return () => {
      mounted = false
    }
  }, [lessonId])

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

  const saveLesson = async () => {
    setIsSavingLesson(true)
    setSaveError(null)
    try {
      const payload = {
        title,
        type,
        content,
        video_url: videoUrl || undefined,
        file_url: fileUrl || undefined,
        duration: duration ?? undefined,
        order: order ?? undefined,
      }
      await apiRequest('put', `/lessons/${lessonId}`, payload)
    } catch (err) {
      console.error('Failed to save lesson', err)
      setSaveError('Failed to save lesson')
    } finally {
      setIsSavingLesson(false)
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
        {/* Lesson details editor */}
        <div className="space-y-4 border-b pb-4">
          <div className="font-medium">Lesson details</div>
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />

            <Label>Type</Label>
            <select value={type} onChange={(e) => setType(e.target.value as any)} className="w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white">
              <option value="text">Text</option>
              <option value="video">Video</option>
              <option value="file">File</option>
              <option value="external_link">External link</option>
            </select>

            <Label>Content</Label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={6} className="w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Video URL</Label>
                <Input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} className="bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              </div>
              <div>
                <Label>File URL</Label>
                <Input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} className="bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Duration (sec)</Label>
                <Input type="number" value={duration ?? ''} onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : undefined)} className="bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              </div>
              <div>
                <Label>Order</Label>
                <Input type="number" value={order ?? ''} onChange={(e) => setOrder(e.target.value ? Number(e.target.value) : undefined)} className="bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={saveLesson} disabled={isSavingLesson}>{isSavingLesson ? 'Saving...' : 'Save lesson'}</Button>
            </div>
            {saveError ? <p className="text-xs text-destructive">{saveError}</p> : null}
          </div>
        </div>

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
