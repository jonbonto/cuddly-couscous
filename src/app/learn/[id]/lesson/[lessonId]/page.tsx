'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LessonViewer } from '@/components/learn/LessonViewer'
import { VideoPlayer } from '@/components/learn/VideoPlayer'
import { learnApi } from '@/lib/api/learn'
import { useProgressSync } from '@/hooks/useProgressSync'
import type { CourseOverview, Lesson, LessonPreview } from '@/types/api'

export default function LessonPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.id as string
  const lessonId = params.lessonId as string

  const [loading, setLoading] = useState(true)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [overview, setOverview] = useState<CourseOverview | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isCompleting, setIsCompleting] = useState(false)

  const allLessons = useMemo(() => overview?.modules.flatMap((module) => module.lessons) ?? [], [overview])
  const currentLessonIndex = allLessons.findIndex((courseLesson) => courseLesson.id === lessonId)
  const previousLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : undefined
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < allLessons.length - 1
      ? allLessons[currentLessonIndex + 1]
      : undefined

  const { publishProgress, flushProgress } = useProgressSync({
    lessonId,
    onPersistProgress: async (positionSeconds) => {
      await learnApi.updateProgress(lessonId, {
        position_seconds: Math.max(0, Math.floor(positionSeconds)),
      })
    },
  })

  const navigateToLesson = useCallback(
    (targetLesson?: LessonPreview) => {
      if (!targetLesson) return
      router.push(`/learn/${courseId}/lesson/${targetLesson.id}`)
    },
    [courseId, router]
  )

  useEffect(() => {
    const loadLessonData = async () => {
      setLoading(true)
      setErrorMessage(null)
      try {
        const [lessonData, overviewData] = await Promise.all([
          learnApi.getLesson(lessonId),
          learnApi.getCourseOverview(courseId),
        ])
        setLesson(lessonData)
        setOverview(overviewData)
      } catch (error) {
        console.error('Failed to load lesson data:', error)
        setErrorMessage('Failed to load lesson')
      } finally {
        setLoading(false)
      }
    }

    if (courseId && lessonId) {
      void loadLessonData()
    }
  }, [courseId, lessonId])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const tagName = target?.tagName?.toLowerCase()
      const isTypingTarget =
        tagName === 'input' || tagName === 'textarea' || target?.getAttribute('contenteditable') === 'true'

      if (isTypingTarget) return

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        navigateToLesson(previousLesson)
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        navigateToLesson(nextLesson)
        return
      }

      if (event.key === 'Escape') {
        event.preventDefault()
        router.push(`/learn/${courseId}`)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [courseId, navigateToLesson, nextLesson, previousLesson, router])

  const handleMarkComplete = async () => {
    setIsCompleting(true)
    try {
      flushProgress()
      await learnApi.markLessonComplete(lessonId)
      if (nextLesson) {
        navigateToLesson(nextLesson)
        return
      }
      router.push(`/learn/${courseId}`)
    } catch (error) {
      console.error('Failed to complete lesson:', error)
    } finally {
      setIsCompleting(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-8">
        <div className="h-[520px] animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  if (!lesson || errorMessage) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold">{errorMessage ?? 'Lesson not found'}</h1>
      </div>
    )
  }

  const isVideoLesson = lesson.type === 'video'

  return (
    <div className="container py-8">
      {isVideoLesson ? (
        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-4 p-6">
              <h1 className="text-2xl font-bold">{lesson.title}</h1>
              <VideoPlayer
                src={lesson.content ?? ''}
                title={lesson.title}
                captionsSrc={lesson.captions_url}
                onProgress={publishProgress}
                onEnded={handleMarkComplete}
              />
              <div className="flex items-center justify-between gap-3">
                <Button variant="outline" onClick={() => navigateToLesson(previousLesson)}>
                  Previous lesson
                </Button>
                <Button onClick={handleMarkComplete} disabled={isCompleting}>
                  {isCompleting ? 'Completing...' : 'Mark as complete'}
                </Button>
                <Button variant="outline" onClick={() => navigateToLesson(nextLesson)}>
                  Next lesson
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <LessonViewer
          lesson={lesson}
          previousLessonTitle={previousLesson?.title}
          nextLessonTitle={nextLesson?.title}
          onPrevious={previousLesson ? () => navigateToLesson(previousLesson) : undefined}
          onNext={nextLesson ? () => navigateToLesson(nextLesson) : undefined}
          onMarkComplete={handleMarkComplete}
        />
      )}
    </div>
  )
}
