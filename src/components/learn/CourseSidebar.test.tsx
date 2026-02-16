import React from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { CourseSidebar } from './CourseSidebar'

const modules = [
  {
    id: 'm1',
    course_id: 'c1',
    title: 'Module One',
    order: 1,
    lessons: [
      { id: 'l1', module_id: 'm1', title: 'L1', type: 'video', order: 1, is_completed: false, is_locked: false },
    ],
    total_lessons: 1,
    completed_lessons: 0,
    progress_percentage: 0,
  },
  {
    id: 'm2',
    course_id: 'c1',
    title: 'Module Two',
    order: 2,
    lessons: [
      { id: 'l2', module_id: 'm2', title: 'L2', type: 'video', order: 1, is_completed: true, is_locked: false },
    ],
    total_lessons: 1,
    completed_lessons: 1,
    progress_percentage: 100,
  },
]

describe('CourseSidebar', () => {
  it('shows module check icon when percent is 100', () => {
    const html = renderToStaticMarkup(
      <CourseSidebar courseTitle="T" modules={modules as any} progressPercentage={50} />
    )

    // module with 100% should show green check icon
    expect(html).toContain('Module Two')
    expect(html).toContain('text-green-600')
  })

  it('does not show module check icon when percent is below 100', () => {
    const html = renderToStaticMarkup(
      <CourseSidebar courseTitle="T" modules={[modules[0]] as any} progressPercentage={0} />
    )

    expect(html).toContain('Module One')
    expect(html).not.toContain('text-green-600')
  })
})
