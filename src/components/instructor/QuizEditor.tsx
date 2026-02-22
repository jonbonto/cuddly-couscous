'use client'

import React, { useCallback, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import type { QuizDetail, QuizQuestionDetail, QuestionOption } from '@/types/api'

export interface QuizEditorProps {
  quiz?: Partial<QuizDetail> | null
  onSave: (payload: any) => Promise<void> | void
  onCancel?: () => void
  isSaving?: boolean
}

function emptyQuestion(): QuizQuestionDetail {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    question_text: '',
    type: 'multiple_choice',
    points: 1,
    order: 0,
    options: [
      { id: `opt-${Date.now()}-a`, question_id: '', option_text: '', is_correct: false, order: 1 },
      { id: `opt-${Date.now()}-b`, question_id: '', option_text: '', is_correct: false, order: 2 },
    ],
    expected_answer: '',
  }
}

// Build API-compatible CreateQuiz payload from editor state (exported for unit tests)
export function buildCreateQuizPayload(input: {
  title: string
  passing_score?: number | ''
  time_limit?: number | ''
  attempt_limit?: number | ''
  questions: QuizQuestionDetail[]
}) {
  const { title, passing_score, time_limit, attempt_limit, questions } = input

  return {
    title: title?.trim() ?? '',
    passing_score: Number(passing_score ?? 0) || 0,
    time_limit: time_limit ? Number(time_limit) : undefined,
    attempt_limit: attempt_limit ? Number(attempt_limit) : undefined,
    questions: questions.map((q) => {
      const options = (q.options ?? []).map((o) => o.option_text)
      let answer: string | string[] = ''

      if (q.type === 'multiple_select') {
        answer = (q.options ?? []).filter((o) => o.is_correct).map((o) => o.option_text)
      } else if (q.type === 'multiple_choice' || q.type === 'true_false') {
        const correct = (q.options ?? []).find((o) => o.is_correct)
        answer = correct ? correct.option_text : (options[0] ?? '')
      } else if (q.type === 'short_answer') {
        answer = (q as any).expected_answer ?? ''
      }

      return {
        type: q.type,
        question: q.question_text,
        options: options.length > 0 ? options : undefined,
        answer,
        points: q.points,
        order: q.order ?? 0,
      }
    }),
  }
}

export function QuizEditor({ quiz, onSave, onCancel, isSaving }: QuizEditorProps) {
  const [title, setTitle] = useState(quiz?.title ?? '')
  const [passingScore, setPassingScore] = useState<number | ''>(quiz?.passing_score ?? '')
  const [timeLimit, setTimeLimit] = useState<number | ''>(quiz?.time_limit ?? '')
  const [maxAttempts, setMaxAttempts] = useState<number | ''>(quiz?.max_attempts ?? '')
  const [questions, setQuestions] = useState<QuizQuestionDetail[]>(() => (quiz?.questions as any) ?? [])

  const totalPoints = useMemo(() => questions.reduce((s, q) => s + (q.points ?? 0), 0), [questions])

  const addQuestion = useCallback(() => {
    setQuestions((q) => [...q, emptyQuestion()])
  }, [])

  const removeQuestion = useCallback((id: string) => {
    setQuestions((q) => q.filter((x) => x.id !== id))
  }, [])

  const updateQuestionField = useCallback((id: string, patch: Partial<QuizQuestionDetail>) => {
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q)))
  }, [])

  const addOption = useCallback((questionId: string) => {
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === questionId
          ? { ...q, options: [...(q.options ?? []), { id: `opt-${Date.now()}`, question_id: q.id, option_text: '', is_correct: false, order: (q.options?.length ?? 0) + 1 }] }
          : q
      )
    )
  }, [])

  const updateOption = useCallback((questionId: string, optionId: string, patch: Partial<QuestionOption>) => {
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === questionId
          ? { ...q, options: (q.options ?? []).map((o) => (o.id === optionId ? { ...o, ...patch } : o)) }
          : q
      )
    )
  }, [])

  const removeOption = useCallback((questionId: string, optionId: string) => {
    setQuestions((qs) => qs.map((q) => (q.id === questionId ? { ...q, options: (q.options ?? []).filter((o) => o.id !== optionId) } : q)))
  }, [])

  /** Build API-compatible CreateQuiz payload from editor state */
  function buildCreateQuizPayload(input: {
    title: string
    passing_score?: number | ''
    time_limit?: number | ''
    attempt_limit?: number | ''
    questions: QuizQuestionDetail[]
  }) {
    const { title, passing_score, time_limit, attempt_limit, questions } = input

    return {
      title: title?.trim() ?? '',
      passing_score: Number(passing_score ?? 0) || 0,
      time_limit: time_limit ? Number(time_limit) : undefined,
      attempt_limit: attempt_limit ? Number(attempt_limit) : undefined,
      questions: questions.map((q) => {
        const options = (q.options ?? []).map((o) => o.option_text)
        let answer: string | string[] = ''

        if (q.type === 'multiple_select') {
          answer = (q.options ?? []).filter((o) => o.is_correct).map((o) => o.option_text)
        } else if (q.type === 'multiple_choice' || q.type === 'true_false') {
          const correct = (q.options ?? []).find((o) => o.is_correct)
          answer = correct ? correct.option_text : (options[0] ?? '')
        } else if (q.type === 'short_answer') {
          answer = ''
        }

        return {
          type: q.type,
          question: q.question_text,
          options: options.length > 0 ? options : undefined,
          answer,
          points: q.points,
          order: q.order ?? 0,
        }
      }),
    }
  }

  const handleSave = useCallback(async () => {
    const payload = buildCreateQuizPayload({
      title,
      passing_score: passingScore,
      time_limit: timeLimit,
      attempt_limit: maxAttempts,
      questions,
    })

    await onSave(payload)
  }, [title, passingScore, timeLimit, maxAttempts, questions, onSave])

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Quiz title</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <Label>Passing score (%)</Label>
          <Input value={String(passingScore ?? '')} type="number" onChange={(e) => setPassingScore(e.target.value === '' ? '' : Number(e.target.value))} />
        </div>
        <div>
          <Label>Time limit (minutes)</Label>
          <Input value={String(timeLimit ?? '')} type="number" onChange={(e) => setTimeLimit(e.target.value === '' ? '' : Number(e.target.value))} />
        </div>
        <div>
          <Label>Max attempts</Label>
          <Input value={String(maxAttempts ?? '')} type="number" onChange={(e) => setMaxAttempts(e.target.value === '' ? '' : Number(e.target.value))} />
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label>Questions</Label>
          <div className="text-sm text-muted-foreground">Total points: {totalPoints}</div>
        </div>

        {questions.length === 0 ? (
          <div className="text-sm text-muted-foreground">No questions yet. Add a question to start.</div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => (
              <fieldset key={q.id} className="rounded-lg border p-4 dark:border-slate-700">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <label className="text-sm font-medium">{idx + 1}. Question</label>
                    <Input
                      value={q.question_text}
                      onChange={(e) => updateQuestionField(q.id, { question_text: e.target.value })}
                      className="w-full rounded-md border px-3 py-2 text-sm mt-2"
                    />

                    <div className="mt-3 grid gap-2 md:grid-cols-3">
                      <div>
                        <Label>Type</Label>
                        <Select value={q.type} onChange={(e) => updateQuestionField(q.id, { type: e.target.value as any })}>
                          <option value="multiple_choice">Multiple choice</option>
                          <option value="multiple_select">Multiple select</option>
                          <option value="true_false">True / False</option>
                          <option value="short_answer">Short answer</option>
                        </Select>
                      </div>

                      <div>
                        <Label>Points</Label>
                        <Input type="number" value={String(q.points ?? 1)} onChange={(e) => updateQuestionField(q.id, { points: Number(e.target.value) })} />
                      </div>

                      <div>
                        <Label>Order</Label>
                        <Input type="number" value={String(q.order ?? idx)} onChange={(e) => updateQuestionField(q.id, { order: Number(e.target.value) })} />
                      </div>
                    </div>

                    {/* Options for choice questions or expected answer for short-answer */}
                    {q.type !== 'short_answer' ? (
                      <div className="mt-3 space-y-2">
                        <div className="text-sm font-medium">Options</div>
                        {(q.options ?? []).map((opt) => (
                          <div key={opt.id} className="flex items-center gap-2">
                            <Checkbox
                              checked={!!opt.is_correct}
                              onChange={(e) => updateOption(q.id, opt.id, { is_correct: (e.target as HTMLInputElement).checked })}
                              className="h-4 w-4 rounded border-slate-300 bg-white dark:bg-slate-800 dark:border-slate-700"
                            />
                            <Input value={opt.option_text} onChange={(e) => updateOption(q.id, opt.id, { option_text: e.target.value })} className="flex-1" />
                            <Button size="sm" variant="outline" onClick={() => removeOption(q.id, opt.id)}>Remove</Button>
                          </div>
                        ))}

                        <div>
                          <Button size="sm" variant="outline" onClick={() => addOption(q.id)}>+ Add option</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3">
                        <Label>Expected answer (sample / accepted)</Label>
                        <Textarea
                          value={(q as any).expected_answer ?? ''}
                          onChange={(e) => updateQuestionField(q.id, { expected_answer: e.target.value })}
                          placeholder="Example answer or model response"
                          
                        />
                      </div>
                    )}
                  </div>

                  <div className="ml-4 flex-shrink-0">
                    <Button size="sm" variant="destructive" onClick={() => removeQuestion(q.id)}>Remove</Button>
                  </div>
                </div>
              </fieldset>
            ))}
          </div>
        )}

        <div className="mt-4">
          <Button onClick={addQuestion}>+ Add question</Button>
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={isSaving || title.trim().length === 0}>{isSaving ? 'Saving...' : 'Save quiz'}</Button>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  )
}
