'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { quizzesApi, SubmitAttemptResponse } from '@/lib/api/quizzes'
import { QuizForm, QuizFormSubmitPayload } from '@/components/learn/QuizForm'
import type { QuizDetail } from '@/types/api'

export default function QuizPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.id as string
  const quizId = params.quizId as string

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [quiz, setQuiz] = useState<QuizDetail | null>(null)
  const [attemptId, setAttemptId] = useState<string | null>(null)
  const [result, setResult] = useState<SubmitAttemptResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    const loadQuiz = async () => {
      setLoading(true)
      setErrorMessage(null)
      try {
        const [quizData, attempt] = await Promise.all([
          quizzesApi.getQuiz(quizId),
          quizzesApi.startAttempt(quizId),
        ])

        setQuiz(quizData)
        setAttemptId(attempt.id)
      } catch (error) {
        console.error('Failed to load quiz:', error)
        setErrorMessage('Unable to load quiz')
      } finally {
        setLoading(false)
      }
    }

    if (quizId) {
      void loadQuiz()
    }
  }, [quizId])

  const handleSubmit = async (payload: QuizFormSubmitPayload) => {
    if (!attemptId) return

    setSubmitting(true)
    try {
      const submissionResult = await quizzesApi.submitAttempt(quizId, attemptId, {
        answers: payload.answers,
        time_spent_seconds: payload.timeSpentSeconds,
        auto_submitted: payload.autoSubmitted,
      })
      setResult(submissionResult)
    } catch (error) {
      console.error('Failed to submit quiz:', error)
      setErrorMessage('Quiz submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-8">
        <div className="h-[420px] animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  if (!quiz || errorMessage) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold">{errorMessage ?? 'Quiz not found'}</h1>
      </div>
    )
  }

  if (result) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="space-y-4 p-6">
            <h1 className="text-2xl font-bold">Quiz results</h1>
            <p className="text-lg">
              Score: <span className="font-semibold">{result.score}%</span>
            </p>
            <p className="text-muted-foreground">
              {result.correct_answers} of {result.total_questions} answers are correct.
            </p>
            <p className={result.passed ? 'text-green-600' : 'text-amber-600'}>
              {result.passed ? 'Passed 🎉' : 'Not passed yet'}
            </p>

            <div className="flex gap-3">
              <Button onClick={() => router.push(`/learn/${courseId}`)}>Back to course</Button>
              <Button variant="outline" onClick={() => router.push(`/learn/${courseId}/lesson/${quiz.lesson_id}`)}>
                Back to lesson
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <Card>
        <CardContent className="space-y-6 p-6">
          <div>
            <h1 className="text-2xl font-bold">{quiz.title}</h1>
            <p className="text-sm text-muted-foreground">
              Passing score: {quiz.passing_score}%
              {quiz.max_attempts ? ` • Max attempts: ${quiz.max_attempts}` : ''}
            </p>
          </div>

          <QuizForm quiz={quiz} accommodationMode onSubmit={handleSubmit} isSubmitting={submitting} />
        </CardContent>
      </Card>
    </div>
  )
}
