'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { learnApi } from '@/lib/api/learn'
import { CourseSidebar } from '@/components/learn/CourseSidebar'
import { QuizList } from '@/components/learn/QuizList'
import type { CourseOverview, LessonPreview } from '@/types/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'

export default function LearnPage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.id as string
  const [overview, setOverview] = useState<CourseOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const search = useSearchParams()
  const recentQuizParam = search?.get('recentQuiz')
  const recentScoreParam = search?.get('recentScore')

  useEffect(() => {
    if (courseId) {
      void loadOverview(courseId)
    }
  }, [courseId])

  const loadOverview = async (id: string) => {
    setLoading(true)
    setErrorMessage(null)

    try {
      const data = await learnApi.getCourseOverview(id)
      setOverview(data)
    } catch (error) {
      console.error('Failed to load course overview:', error)
      setErrorMessage('Failed to load course overview')
    } finally {
      setLoading(false)
    }
  }

  const handleLessonSelect = (lesson: LessonPreview) => {
    if (lesson.is_locked) return
    router.push(`/learn/${courseId}/lesson/${lesson.id}`)
  }

  const handleContinue = () => {
    if (!overview) return
    const nextLesson = overview.next_lesson ?? overview.modules.flatMap((module) => module.lessons)[0]
    if (!nextLesson) return
    router.push(`/learn/${courseId}/lesson/${nextLesson.id}`)
  }

  if (loading) {
    return (
      <div className="container py-8">
        <div className="h-[600px] animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  if (!overview || errorMessage) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-bold">{errorMessage ?? 'Course not found'}</h1>
      </div>
    )
  }

  const { course, modules, progress, next_lesson: nextLesson } = overview

  // If the course overview was opened with query params from a recent quiz
  // submission, find the matching quiz and surface the score inline.
  const recentQuizId = recentQuizParam ?? undefined
  const recentScore = recentScoreParam ? Number(recentScoreParam) : undefined

  return (
    <div className="flex min-h-screen">
      <CourseSidebar
        courseTitle={course.title}
        modules={modules}
        progressPercentage={progress.progress_percentage}
        activeLessonId={nextLesson?.id}
        onLessonSelect={handleLessonSelect}
      />

      <div className="flex-1">
        <div className="border-b bg-background p-4">
          <h1 className="text-xl font-semibold">{course.title}</h1>
          {course.description ? (
            <p className="mt-1 text-sm text-muted-foreground">{course.description}</p>
          ) : null}
        </div>

        <div className="p-8">
          <Card className="mb-8">
            <CardContent className="p-6">
              <h2 className="mb-2 text-2xl font-bold">Continue learning</h2>
              <p className="text-muted-foreground">
                {progress.completed_lessons} of {progress.total_lessons} lessons completed
              </p>

              <div className="mt-6 rounded-lg border bg-muted/30 p-4">
                <p className="text-sm text-muted-foreground">Next lesson</p>
                <p className="text-base font-semibold">{nextLesson?.title ?? 'Start first lesson'}</p>

                <Button className="mt-4" onClick={handleContinue}>
                  {nextLesson ? 'Resume lesson' : 'Start course'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <QuizList courseId={course.id} quizzes={overview.quizzes} recentQuizId={recentQuizId} recentScore={recentScore} />
        </div>
      </div>
    </div>
  )
}
