'use client'

import React, { KeyboardEvent, useMemo, useRef } from 'react'
import { CheckCircle2, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { LessonPreview, ModuleSummary } from '@/types/api'

export interface CourseSidebarProps {
  courseTitle: string
  modules: ModuleSummary[]
  progressPercentage: number
  activeLessonId?: string
  onLessonSelect?: (lesson: LessonPreview) => void
  className?: string
}

/** Renders course modules and lessons with keyboard-navigable lesson items. */
export function CourseSidebar({
  courseTitle,
  modules,
  progressPercentage,
  activeLessonId,
  onLessonSelect,
  className,
}: CourseSidebarProps) {
  const lessonButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const lessonOrder = useMemo(() => modules.flatMap((module) => module.lessons), [modules])

  const moveFocus = (currentLessonId: string, direction: 1 | -1) => {
    const currentIndex = lessonOrder.findIndex((lesson) => lesson.id === currentLessonId)
    if (currentIndex === -1) return
    const nextIndex = currentIndex + direction
    if (nextIndex < 0 || nextIndex >= lessonOrder.length) return
    const nextLesson = lessonOrder[nextIndex]
    lessonButtonRefs.current[nextLesson.id]?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, lessonId: string) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      moveFocus(lessonId, 1)
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      moveFocus(lessonId, -1)
    }
  }

  return (
    <aside className={cn('w-80 border-r bg-muted/30 p-4', className)}>
      <div className="mb-4">
        <h2 className="text-base font-semibold">{courseTitle}</h2>
        <p className="text-sm text-muted-foreground">Progress: {progressPercentage}%</p>
        <div className="mt-2 h-2 w-full rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.max(0, Math.min(100, progressPercentage))}%` }}
          />
        </div>
      </div>

      <nav role="navigation" aria-label="Course modules and lessons" className="space-y-4">
        {modules.length === 0 ? (
          <div className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
            No lessons available yet.
          </div>
        ) : (
          modules.map((module) => (
            <section key={module.id} className="space-y-2">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <span className="flex-1">{module.title}</span>
                {module.progress_percentage === 100 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-green-600" aria-hidden="true" />
                    <span className="sr-only">Module complete</span>
                  </>
                ) : null}
              </h3>
              <ul className="space-y-1">
                {module.lessons.map((lesson) => {
                  const isActive = lesson.id === activeLessonId
                  return (
                    <li key={lesson.id}>
                      <button
                        ref={(buttonRef) => {
                          lessonButtonRefs.current[lesson.id] = buttonRef
                        }}
                        type="button"
                        disabled={lesson.is_locked}
                        onKeyDown={(event) => handleKeyDown(event, lesson.id)}
                        onClick={() => onLessonSelect?.(lesson)}
                        className={cn(
                          'flex w-full items-center gap-2 rounded-md border px-3 py-2 text-left text-sm',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                          isActive && 'border-primary bg-primary/10',
                          lesson.is_locked && 'cursor-not-allowed opacity-60'
                        )}
                        aria-current={isActive ? 'step' : undefined}
                      >
                        {lesson.is_completed ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" aria-hidden="true" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        )}
                        <span className="truncate">{lesson.title}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))
        )}
      </nav>
    </aside>
  )
}
