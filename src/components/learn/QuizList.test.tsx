import React from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { QuizList } from './QuizList'

const quizzes = [
  { id: 'q1', lesson_id: 'l1', title: 'Quiz 1', passing_score: 70 },
  { id: 'q2', lesson_id: 'l2', title: 'Quiz 2', passing_score: 80 },
]

describe('QuizList', () => {
  it('renders quiz cards when quizzes provided', () => {
    const html = renderToStaticMarkup(<QuizList courseId="course-1" quizzes={quizzes as any} />)
    expect(html).toContain('Quiz 1')
    expect(html).toContain('Passing score: 70%')
  })

  it('returns null when no quizzes', () => {
    const html = renderToStaticMarkup(<QuizList courseId="course-1" quizzes={null} />)
    expect(html).toBe('')
  })
})
