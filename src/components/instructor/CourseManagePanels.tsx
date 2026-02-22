'use client'

import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Course } from '@/types/api'

interface Props {
  course?: Course | null
  overviewModules?: Array<any>
  isCreatingModule?: boolean
  newModuleTitle?: string
  newModuleOrder?: number | undefined
  onChangeNewModuleTitle?: (v: string) => void
  onChangeNewModuleOrder?: (v?: number) => void
  onStartCreateModule?: () => void
  onCancelCreateModule?: () => void
  onAddModule?: () => void
}

export function CourseManagePanels({
  course,
  overviewModules = [],
  isCreatingModule = false,
  newModuleTitle = '',
  newModuleOrder,
  onChangeNewModuleTitle,
  onChangeNewModuleOrder,
  onStartCreateModule,
  onCancelCreateModule,
  onAddModule,
}: Props) {
  return (
    <div className="mt-6 grid gap-6 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Modules</CardTitle>
        </CardHeader>
        <CardContent>
          {overviewModules.length === 0 ? (
            <p className="text-sm text-muted-foreground">No modules yet. Add one to get started.</p>
          ) : (
            <div className="space-y-3">
              {overviewModules.map((m) => (
                <div key={m.id} className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{m.title}</div>
                    <div className="text-xs text-muted-foreground">{m.total_lessons ?? 0} lessons</div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/instructor/courses/${course?.id}/modules/${m.id}/edit`}>
                      <Button size="sm" variant="outline">Edit</Button>
                    </Link>
                    <Link href={`/instructor/courses/${course?.id}/quizzes/create?moduleId=${m.id}`}>
                      <Button size="sm" variant="outline">Add quiz</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 border-t pt-4">
            {isCreatingModule ? (
              <div className="space-y-3">
                <input
                  value={newModuleTitle}
                  onChange={(e) => onChangeNewModuleTitle?.(e.target.value)}
                  placeholder="Module title"
                  className="w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
                <input
                  value={newModuleOrder ?? ''}
                  onChange={(e) => onChangeNewModuleOrder?.(e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="Order (optional)"
                  className="w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  type="number"
                />
                <div className="flex gap-2">
                  <Button onClick={onAddModule} disabled={!newModuleTitle}>Add module</Button>
                  <Button variant="outline" onClick={onCancelCreateModule}>Cancel</Button>
                </div>
              </div>
            ) : (
              <Button onClick={onStartCreateModule}>+ Add module</Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quizzes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(course && (course as any).quizzes && (course as any).quizzes.length > 0) ? (
              (course as any).quizzes.map((q: any) => (
                <div key={q.id} className="flex items-center justify-between">
                  <div className="font-medium">{q.title}</div>
                  <div>
                    <Link href={`/instructor/quizzes/${q.id}/edit`}>
                      <Button size="sm" variant="outline">Edit</Button>
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No quizzes available (use Create quiz).</p>
            )}

            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Create quizzes from a module (use Add quiz on a module).</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          {(course && (course as any).assignments && (course as any).assignments.length > 0) ? (
            <div className="space-y-2">
              {(course as any).assignments.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between">
                  <div className="font-medium">{a.title}</div>
                  <div>
                    <Link href={`/instructor/assignments/${a.id}/edit`}>
                      <Button size="sm" variant="outline">Edit</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No assignments yet.</p>
          )}

          <div className="mt-4">
            <Link href={`/instructor/courses/${course?.id}/assignments/create`}>
              <Button size="sm">Create assignment</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
