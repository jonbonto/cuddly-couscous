'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import type { QuizAnswerSubmission } from '@/lib/api/quizzes'
import type { QuizDetail, Question } from '@/types/api'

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

/**
 * Parses JSON-encoded options string and returns an array of option texts.
 * Handles both raw strings and JSON-encoded arrays.
 */
function parseOptions(optionsStr: string): string[] {
  if (!optionsStr) return []
  try {
    const parsed = JSON.parse(optionsStr)
    return Array.isArray(parsed) ? parsed.filter((o) => o !== '') : []
  } catch {
    return [optionsStr]
  }
}


/** Renders quiz questions with countdown timer and accommodation pause support. */
export function QuizForm({ quiz, accommodationMode = false, onSubmit, isSubmitting }: QuizFormProps) {
  const [remainingSeconds, setRemainingSeconds] = useState((quiz.time_limit ?? 0) * 60)
  const [isPaused, setIsPaused] = useState(false)
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string | string[]>>({})
  const [shortAnswers, setShortAnswers] = useState<Record<string, string>>({})

  const totalSeconds = useMemo(() => (quiz.time_limit ?? 0) * 60, [quiz.time_limit])
  const timeSpentSeconds = useMemo(
    () => Math.max(0, totalSeconds - remainingSeconds),
    [remainingSeconds, totalSeconds]
  )

  const handleOptionChange = (questionId: string, optionValue: string, isMultiSelect: boolean) => {
    setSelectedOptions((current) => {
      if (isMultiSelect) {
        const selected = Array.isArray(current[questionId]) ? (current[questionId] as string[]) : []
        const updated = selected.includes(optionValue)
          ? selected.filter((o) => o !== optionValue)
          : [...selected, optionValue]
        return { ...current, [questionId]: updated }
      } else {
        return { ...current, [questionId]: optionValue }
      }
    })
  }

  const handleShortAnswerChange = (questionId: string, answer: string) => {
    setShortAnswers((current) => ({
      ...current,
      [questionId]: answer,
    }))
  }

  const buildAnswers = useCallback((): QuizAnswerSubmission[] => {
    const answers: QuizAnswerSubmission[] = []

    Object.entries(selectedOptions).forEach(([questionId, value]) => {
      if (value && (Array.isArray(value) ? value.length > 0 : true)) {
        answers.push({
          question_id: questionId,
          selected_option_ids: Array.isArray(value) ? value : [value],
        })
      }
    })

    Object.entries(shortAnswers).forEach(([questionId, answer]) => {
      if (answer.trim()) {
        answers.push({
          question_id: questionId,
          short_answer: answer,
        })
      }
    })

    return answers
  }, [selectedOptions, shortAnswers])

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

      {quiz.questions.map((question, questionIndex) => {
        const q = question as Question
        const questionText = 'question' in q ? q.question : (question as any).question_text
        const optionType = 'type' in q ? q.type : (question as any).type
        const optionsStr = 'options' in q && typeof q.options === 'string' ? q.options : ''
        const optionsList = optionsStr ? parseOptions(optionsStr) : ((question as any).options ?? [])
        const isMultiSelect = optionType === 'multiple_select'
        const isShortAnswer = optionType === 'short_answer'

        return (
          <fieldset key={question.id} className="space-y-3 rounded-lg border p-4">
            <legend className="px-1 font-medium">
              {questionIndex + 1}. {questionText}
            </legend>

            {isShortAnswer ? (
              <Textarea
                placeholder="Enter your answer..."
                value={shortAnswers[question.id] ?? ''}
                onChange={(e) => handleShortAnswerChange(question.id, e.target.value)}
                className="min-h-[100px]"
              />
            ) : Array.isArray(optionsList) && optionsList.length > 0 ? (
              <div className="space-y-2">
                {optionsList.map((option, optionIndex) => {
                  const optionId = `${question.id}-opt-${optionIndex}`
                  const isSelected = isMultiSelect
                    ? Array.isArray(selectedOptions[question.id]) &&
                      (selectedOptions[question.id] as string[]).includes(option)
                    : selectedOptions[question.id] === option

                  return isMultiSelect ? (
                    <label key={optionId} className="flex items-center gap-2 text-sm">
                      <Checkbox
                          id={optionId}
                          checked={isSelected}
                          onChange={() => handleOptionChange(question.id, option, true)}
                        />
                      <span>{option}</span>
                    </label>
                  ) : (
                    <label key={optionId} className="flex items-center gap-2 text-sm">
                      <input
                        type="radio"
                        id={optionId}
                        name={question.id}
                        value={option}
                        checked={isSelected}
                        onChange={() => handleOptionChange(question.id, option, false)}
                      />
                      <span>{option}</span>
                    </label>
                  )
                })}
              </div>
            ) : null}
          </fieldset>
        )
      })}

      <div className="flex justify-end">
        <Button type="submit" disabled={Boolean(isSubmitting)}>
          {isSubmitting ? 'Submitting...' : 'Submit quiz'}
        </Button>
      </div>
    </form>
  )
}
