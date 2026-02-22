import React from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { LessonForm } from './LessonForm'

describe('LessonForm', () => {
  it('renders aria-live status region for caption updates', () => {
    const html = renderToStaticMarkup(<LessonForm lessonId="lesson-1" lessonTitle="Lesson 1" />)

    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('aria-atomic="true"')
    expect(html).toContain('role="status"')
  })

  it('renders helper text for sync accuracy guidance', () => {
    const html = renderToStaticMarkup(<LessonForm lessonId="lesson-2" lessonTitle="Lesson 2" />)

    expect(html).toContain('Sync target: ±100ms from spoken audio')
  })

  it('renders lesson details editing fields', () => {
    const html = renderToStaticMarkup(<LessonForm lessonId="lesson-3" lessonTitle="Lesson 3" />)

    expect(html).toContain('Lesson details')
    expect(html).toContain('Type')
    expect(html).toContain('Content')
    expect(html).toContain('Video URL')
    expect(html).toContain('File URL')
    expect(html).toContain('Duration')
    expect(html).toContain('Save lesson')
  })
})
