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
})
