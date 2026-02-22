'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { quizzesApi } from '@/lib/api/quizzes'
import { QuizEditor } from '@/components/instructor/QuizEditor'
import { Card, CardContent } from '@/components/ui/card'

export default function EditQuizPage() {
  const params = useParams()
  const router = useRouter()
  const quizId = params.quizId as string
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [quiz, setQuiz] = useState<any | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await quizzesApi.getQuiz(quizId)
        setQuiz(data)
      } catch (err) {
        console.error(err)
        setError('Failed to load quiz')
      } finally {
        setLoading(false)
      }
    }

    if (quizId) void load()
  }, [quizId])

  const handleSave = async (payload: any) => {
    if (!quiz) return
    setSaving(true)
    setError(null)
    try {
      const updated = await quizzesApi.update(quizId, { ...quiz, ...payload })
      setQuiz(updated)
    } catch (err) {
      console.error(err)
      setError('Failed to save quiz')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container max-w-3xl py-8">
      <Card>
        <CardContent>
          <h1 className="text-2xl font-bold mb-4">Edit quiz</h1>
          {loading ? (
            <div className="h-40 animate-pulse rounded-lg bg-muted" />
          ) : error ? (
            <div className="text-sm text-destructive">{error}</div>
          ) : quiz ? (
            <QuizEditor quiz={quiz} onSave={handleSave} isSaving={saving} onCancel={() => router.back()} />
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
