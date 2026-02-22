import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'lesson-1' }),
  useRouter: () => ({ back: () => {} }),
}))

import EditLessonPage from './page'

describe('EditLessonPage (smoke)', () => {
  it('renders LessonForm and Back button', () => {
    const html = renderToStaticMarkup(<EditLessonPage /> as any)
    expect(html).toContain('Edit Lesson')
    expect(html).toContain('Back')
  })
})