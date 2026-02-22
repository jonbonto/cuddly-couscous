import React from 'react'
import React from 'react'
import { describe, it, expect, vi } from 'vitest'
// basic export smoke test (do not mount Next client hooks in unit test)
vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'course-1' }),
  useSearchParams: () => ({ get: (k: string) => null }),
  useRouter: () => ({ push: () => {} }),
}))

import * as PageModule from './page'

describe('CreateQuizPage (exports)', () => {
  it('exports a page component', () => {
    expect(typeof PageModule.default).toBe('function')
  })
})