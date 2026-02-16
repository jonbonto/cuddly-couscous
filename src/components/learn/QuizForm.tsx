'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { QuizAnswerSubmission } from '@/lib/api/quizzes'
import type { QuizDetail } from '@/types/api'

export interface QuizFormSubmitPayload {
  answers: QuizAnswerSubmission[]
  timeSpentSeconds: number
  autoSubmitted: boolean
}

export interface QuizFormProps {
  quiz: QuizDetail
  accommodationMode?: boolean
  onSubmit: (payload: QuizFormSubmitPayload) => void | Promise<void>
  isSubmitting?: boolean
}

/** Renders quiz questions with countdown timer and accommodation pause support. */
export function QuizForm({ quiz, accommodationMode = false, onSubmit, isSubmitting }: QuizFormProps) {
  const [remainingSeconds, setRemainingSeconds] = useState((quiz.time_limit ?? 0) * 60)
  const [isPaused, setIsPaused] = useState(false)
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({})

  const totalSeconds = useMemo(() => (quiz.time_limit ?? 0) * 60, [quiz.time_limit])
  const timeSpentSeconds = useMemo(
    () => Math.max(0, totalSeconds - remainingSeconds),
    [remainingSeconds, totalSeconds]
  )

  const handleOptionChange = (questionId: string, optionId: string) => {
    setSelectedOptions((current) => ({
      ...current,
      [questionId]: optionId,
    }))
  }

  const buildAnswers = useCallback((): QuizAnswerSubmission[] => {
    return Object.entries(selectedOptions).map(([questionId, selectedOptionId]) => ({
      question_id: questionId,
      selected_option_ids: [selectedOptionId],
    }))
  }, [selectedOptions])

  const handleSubmit = useCallback(async (autoSubmitted: boolean) => {
    await onSubmit({
      answers: buildAnswers(),
      timeSpentSeconds,
      autoSubmitted,
    })
  }, [buildAnswers, onSubmit, timeSpentSeconds])

  useEffect(() => {
    if (!quiz.time_limit || isPaused || remainingSeconds <= 0) return

    const timerId = setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          clearInterval(timerId)
          void handleSubmit(true)
          return 0
        }
        return current - 1
      })
    }, 1000)

    return () => {
      clearInterval(timerId)
    }
  }, [handleSubmit, isPaused, quiz.time_limit, remainingSeconds])

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60)
    const remaining = seconds % 60
    return `${minutes}:${remaining.toString().padStart(2, '0')}`
  }

  if (!quiz.can_attempt) {
    return (
      <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        You reached the maximum number of attempts for this quiz.
      </div>
    )
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault()
        void handleSubmit(false)
      }}
    >
      {quiz.time_limit ? (
        <div className="rounded-lg border bg-muted/20 p-4">
          <p className="text-sm font-medium">Time remaining</p>
          <p className="text-2xl font-bold" aria-live="polite" aria-atomic="true">
            {formatTime(remainingSeconds)}
          </p>

          {accommodationMode ? (
            <Button
              type="button"
              variant="outline"
              className="mt-3"
              onClick={() => setIsPaused((current) => !current)}
            >
              {isPaused ? 'Resume timer' : 'Pause timer'}
            </Button>
          ) : null}
        </div>
      ) : null}

      {quiz.questions.map((question, questionIndex) => (
        <fieldset key={question.id} className="space-y-3 rounded-lg border p-4">
          <legend className="px-1 font-medium">
            {questionIndex + 1}. {question.question_text}
          </legend>

          <div className="space-y-2">
            {question.options?.map((option) => (
              <label key={option.id} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name={question.id}
                  value={option.id}
                  checked={selectedOptions[question.id] === option.id}
                  onChange={() => handleOptionChange(question.id, option.id)}
                />
                <span>{option.option_text}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="flex justify-end">
        <Button type="submit" disabled={Boolean(isSubmitting)}>
          {isSubmitting ? 'Submitting...' : 'Submit quiz'}
        </Button>
      </div>
    </form>
  )
}
