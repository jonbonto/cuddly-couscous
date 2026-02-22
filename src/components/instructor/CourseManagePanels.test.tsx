import React from 'react'
import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { CourseManagePanels } from './CourseManagePanels'

const course = {
  id: 'course-1',
  title: 'C1',
  description: 'desc',
  status: 'published',
  instructor_id: 'i1',
  assignments: [ { id: 'a1', title: 'Assign 1' } ],
  quizzes: [ { id: 'q1', title: 'Quiz 1' } ],
}

const modules = [ { id: 'm1', title: 'Module 1', total_lessons: 2 } ]

describe('CourseManagePanels', () => {
  it('renders modules, quizzes and assignments lists and actions', () => {
    const html = renderToStaticMarkup(
      <CourseManagePanels
        course={course as any}
        overviewModules={modules as any}
        isCreatingModule={true}
        newModuleTitle={''}
        newModuleOrder={undefined}
      />
    )

    expect(html).toContain('Modules')
    expect(html).toContain('Module 1')
    expect(html).toContain('Quizzes')
    expect(html).toContain('Quiz 1')
    expect(html).toContain('Assignments')
    expect(html).toContain('Assign 1')
    expect(html).toContain('/instructor/courses/course-1/quizzes/create?moduleId=m1')
    expect(html).toContain('Create assignment')

    // module inputs should include dark-mode aware styling
    expect(html).toContain('dark:bg-slate-800')
    expect(html).toContain('dark:text-white')
    expect(html).toContain('dark:border-slate-700')
  })

  it('shows empty states when no data', () => {
    const html = renderToStaticMarkup(<CourseManagePanels course={null} overviewModules={[]} />)
    expect(html).toContain('No modules yet')
    expect(html).toContain('No quizzes available')
    expect(html).toContain('No assignments yet')
  })
})