import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { LessonViewer } from './LessonViewer'

const baseLesson = {
  id: 'lesson-1',
  module_id: 'module-1',
  title: 'Test Lesson',
  type: 'text',
  content: 'Hello world',
  order: 1,
  created_at: new Date().toISOString(),
}

describe('LessonViewer', () => {
  it('renders mark complete button when onMarkComplete provided', () => {
    const html = renderToStaticMarkup(
      <LessonViewer lesson={baseLesson as any} onMarkComplete={() => {}} />
    )

    expect(html).toContain('Mark as complete')
  })

  it('renders disabled mark complete button when onMarkComplete not provided', () => {
    const html = renderToStaticMarkup(<LessonViewer lesson={baseLesson as any} />)
    expect(html).toContain('Mark as complete')
    expect(html).toContain('disabled')
  })
})
