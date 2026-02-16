'use client'

import React from 'react'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { Lesson } from '@/types/api'

export interface LessonViewerProps {
  lesson: Lesson
  previousLessonTitle?: string
  nextLessonTitle?: string
  onPrevious?: () => void
  onNext?: () => void
  onMarkComplete?: () => void
}

function renderLessonContent(content: string) {
  const contentBlocks = content.split('```')

  return contentBlocks.map((block, index) => {
    const isCodeBlock = index % 2 === 1
    if (isCodeBlock) {
      return (
        <pre key={`code-${index}`} className="overflow-x-auto rounded-md bg-muted p-4 text-sm">
          <code>{block}</code>
        </pre>
      )
    }

    return block
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .map((line, lineIndex) => (
        <p key={`p-${index}-${lineIndex}`} className="mb-3 leading-7 text-foreground/90">
          {line}
        </p>
      ))
  })
}

/** Renders lesson content and next/previous navigation actions for learning flow. */
export function LessonViewer({
  lesson,
  previousLessonTitle,
  nextLessonTitle,
  onPrevious,
  onNext,
  onMarkComplete,
}: LessonViewerProps) {
  const content = lesson.content ?? ''
  const isFileLesson = lesson.type === 'file'

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <h2 className="mb-4 text-2xl font-bold">{lesson.title}</h2>

          {isFileLesson ? (
            <a
              href={content}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              <Download className="h-4 w-4" />
              Download lesson file
            </a>
          ) : (
            <div className="prose max-w-none dark:prose-invert">{renderLessonContent(content)}</div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-4">
        <Button variant="outline" disabled={!onPrevious} onClick={onPrevious}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          {previousLessonTitle ? `Previous: ${previousLessonTitle}` : 'Previous lesson'}
        </Button>

        <div className="flex-1 flex items-center justify-center">
          <Button
            variant="secondary"
            onClick={onMarkComplete}
            disabled={!onMarkComplete}
            data-testid="mark-complete"
          >
            Mark as complete
          </Button>
        </div>

        <Button disabled={!onNext} onClick={onNext}>
          {nextLessonTitle ? `Next: ${nextLessonTitle}` : 'Next lesson'}
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
