'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AssignmentForm, AssignmentSubmitPayload } from '@/components/learn/AssignmentForm'
import { assignmentsApi } from '@/lib/api/assignments'
import type { Assignment, Submission } from '@/types/api'

export default function AssignmentPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.id as string
  const assignmentId = params.assignmentId as string

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const latestSubmission = useMemo(() => submissions[0] ?? null, [submissions])

  useEffect(() => {
    const loadAssignmentData = async () => {
      setLoading(true)
      setErrorMessage(null)
      try {
        const [assignmentData, submissionData] = await Promise.all([
          assignmentsApi.getAssignment(assignmentId),
          assignmentsApi.listSubmissions(assignmentId),
        ])

        setAssignment(assignmentData)
        setSubmissions(submissionData)
      } catch (error) {
        console.error('Failed to load assignment:', error)
        setErrorMessage('Unable to load assignment')
      } finally {
        setLoading(false)
      }
    }

    if (assignmentId) {
      void loadAssignmentData()
    }
  }, [assignmentId])

  const handleSubmit = async (payload: AssignmentSubmitPayload) => {
    setSubmitting(true)
    try {
      const submission = await assignmentsApi.submitAssignment(assignmentId, {
        content: payload.content,
        file_url: payload.file ? `local://${payload.file.name}` : undefined,
      })
      setSubmissions((current) => [submission, ...current])
    } catch (error) {
      console.error('Failed to submit assignment:', error)
      setErrorMessage('Submission failed')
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

  if (!assignment || errorMessage) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold">{errorMessage ?? 'Assignment not found'}</h1>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <Card>
        <CardContent className="space-y-6 p-6">
          <AssignmentForm assignment={assignment} isSubmitting={submitting} onSubmit={handleSubmit} />

          {latestSubmission ? (
            <div className="rounded-lg border bg-muted/20 p-4">
              <h3 className="font-medium">Latest submission status</h3>
              <p className="text-sm text-muted-foreground">
                Submitted at: {new Date(latestSubmission.submitted_at).toLocaleString()}
              </p>
              <p className="text-sm">Status: {latestSubmission.status ?? 'submitted'}</p>
              {latestSubmission.grade !== undefined ? (
                <p className="text-sm font-medium">Grade: {latestSubmission.grade}</p>
              ) : null}
              {latestSubmission.feedback ? (
                <p className="mt-2 text-sm text-muted-foreground">Feedback: {latestSubmission.feedback}</p>
              ) : null}
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button variant="outline" onClick={() => router.push(`/learn/${courseId}`)}>
              Back to course
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
