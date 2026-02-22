import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'course-1', moduleId: 'm1' }),
  useRouter: () => ({ back: () => {} }),
}))

vi.mock('@/lib/api/modules', () => ({
  modulesApi: {
    listByCourse: vi.fn(),
    update: vi.fn(),
  },
}))

import { modulesApi } from '@/lib/api/modules'
import EditModulePage from './page'

describe('EditModulePage (smoke)', () => {
  it('exports a page component and renders heading', () => {
    const html = renderToStaticMarkup(<EditModulePage /> as any)
    expect(html).toContain('Edit module')
  })

  it('renders lesson creation inputs (dark-mode friendly classes)', () => {
    const html = renderToStaticMarkup(<EditModulePage /> as any)
    expect(html).toContain('New lesson title')
    expect(html).toContain('dark:bg-slate-800')
  })

  it('renders a Back button', () => {
    const html = renderToStaticMarkup(<EditModulePage /> as any)
    expect(html).toContain('Back')
  })
})