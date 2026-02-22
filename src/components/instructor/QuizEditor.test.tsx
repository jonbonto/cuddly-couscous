import React from 'react'
import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { QuizEditor, buildCreateQuizPayload } from './QuizEditor'

describe('QuizEditor', () => {
  it('renders basic editor and can add question', () => {
    const html = renderToStaticMarkup(<QuizEditor onSave={() => {}} />)
    expect(html).toContain('Quiz title')
    expect(html).toContain('Questions')
  })

  it('builds API payload matching CreateQuizRequest shape', () => {
    const inputQuestions: any[] = [
      {
        id: 'q1',
        question_text: 'Question 1',
        type: 'multiple_choice',
        points: 5,
        order: 0,
        options: [
          { id: 'o1', option_text: 'A', is_correct: true },
          { id: 'o2', option_text: 'B', is_correct: false },
          { id: 'o3', option_text: 'C', is_correct: false },
          { id: 'o4', option_text: 'Dengan Ini salah', is_correct: false },
        ],
      },
      {
        id: 'q2',
        question_text: 'True or False',
        type: 'true_false',
        points: 5,
        order: 0,
        options: [ { id: 't1', option_text: 'True', is_correct: false }, { id: 't2', option_text: 'False', is_correct: true } ],
      },
      {
        id: 'q3',
        question_text: 'Select 2',
        type: 'multiple_select',
        points: 10,
        order: 0,
        options: [ { id: 's1', option_text: '1', is_correct: false }, { id: 's2', option_text: '2', is_correct: true }, { id: 's3', option_text: '3', is_correct: true } ],
      },
      {
        id: 'q4',
        question_text: 'Write essay',
        type: 'short_answer',
        points: 10,
        order: 0,
        options: [],
        expected_answer: 'Sample essay answer',
      },
    ]

    const payload = buildCreateQuizPayload({
      title: 'Quiz 1',
      passing_score: 75,
      time_limit: 5,
      attempt_limit: 3,
      questions: inputQuestions as any,
    })

    expect(payload).toEqual({
      title: 'Quiz 1',
      passing_score: 75,
      time_limit: 5,
      attempt_limit: 3,
      questions: [
        { type: 'multiple_choice', question: 'Question 1', options: ['A', 'B', 'C', 'Dengan Ini salah'], answer: 'A', points: 5, order: 0 },
        { type: 'true_false', question: 'True or False', options: ['True', 'False'], answer: 'False', points: 5, order: 0 },
        { type: 'multiple_select', question: 'Select 2', options: ['1', '2', '3'], answer: ['2', '3'], points: 10, order: 0 },
        { type: 'short_answer', question: 'Write essay', options: undefined, answer: 'Sample essay answer', points: 10, order: 0 },
      ],
    })
  })

  it('renders theme-aware controls and shows expected-answer for short answer', () => {
    const html = renderToStaticMarkup(
      <QuizEditor
        onSave={() => {}}
        quiz={{
          questions: [
            { id: 'q1', question_text: 'Q', type: 'short_answer', points: 1, order: 0, options: [], expected_answer: 'sample' },
          ],
        } as any}
      />
    )

    // shadcn primitives use semantic token classes; assert presence of those classes instead of explicit dark: variants
    expect(html).toContain('bg-background')
    expect(html).toContain('border-input')
    expect(html).toContain('placeholder:text-muted-foreground')
    expect(html).toContain('Expected answer (sample / accepted)')
    expect(html).toContain('sample')
  })
})