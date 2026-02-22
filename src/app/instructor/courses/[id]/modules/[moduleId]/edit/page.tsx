'use client'

import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { modulesApi } from '@/lib/api/modules'
import { apiRequest } from '@/lib/api-client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft } from 'lucide-react'
import type { LessonPreview } from '@/types/api'  

export default function EditModulePage() {
  const params = useParams()
  const router = useRouter()
  const moduleId = params.moduleId as string
  const [title, setTitle] = useState('')
  const [order, setOrder] = useState<number | undefined>(undefined)
  const [lessons, setLessons] = useState<LessonPreview[]>([])
  const [newLessonTitle, setNewLessonTitle] = useState('')
  const [newLessonOrder, setNewLessonOrder] = useState<number | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [creatingLesson, setCreatingLesson] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        // best-effort: fetch course modules and find this module by id
        const courseId = (params as any).id as string | undefined
        if (courseId) {
          const list = await modulesApi.listByCourse(courseId)
          const mod = list.find((m: any) => String(m.id) === String(moduleId))
          if (mod) {
            setTitle(mod.title ?? '')
            setOrder(typeof mod.order === 'number' ? mod.order : undefined)

            // If the modules list includes lessons use them; otherwise fetch lessons directly.
            if (Array.isArray(mod.lessons) && mod.lessons.length > 0) {
              setLessons((mod.lessons ?? []) as LessonPreview[])
            } else {
              try {
                const lessonsRes = await apiRequest<LessonPreview[]>('get', `/modules/${moduleId}/lessons`)
                if (lessonsRes && Array.isArray(lessonsRes.data)) {
                  setLessons(lessonsRes.data as LessonPreview[])
                }
              } catch (err) {
                // best-effort — log and continue with empty list
                console.warn('Failed to fetch lessons for module directly', err)
                setLessons([])
              }
            }
          }
        }
      } catch (err) {
        console.warn(err)
      } finally {
        setLoading(false)
      }
    }

    if (moduleId) void load()
  }, [moduleId])

  const handleSave = async () => {
    setSaving(true)
    try {
      await modulesApi.update(moduleId, { title, order })
      router.back()
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const createLesson = async () => {
    if (!newLessonTitle.trim()) return
    setCreatingLesson(true)
    try {
      const payload = { title: newLessonTitle.trim(), order: newLessonOrder }
      const res = await apiRequest('post', `/modules/${moduleId}/lessons`, payload)
      if (res && res.data) {
        setLessons((ls) => [...ls, res.data as LessonPreview])
        setNewLessonTitle('')
        setNewLessonOrder(undefined)
      }
    } catch (err) {
      console.error('Failed to create lesson', err)
    } finally {
      setCreatingLesson(false)
    }
  }

  return (
    <div className="container max-w-2xl py-8">
      <div className="mb-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()} aria-label="Back">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit module</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <Label>Order</Label>
              <Input value={order ?? ''} onChange={(e) => setOrder(e.target.value ? Number(e.target.value) : undefined)} />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
              <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
            </div>

            <div className="mt-6 border-t pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Lessons</div>
                  <div className="text-xs text-muted-foreground">Manage lessons in this module</div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => { /* focus/create UI below */ }}>Refresh</Button>
                </div>
              </div>

              {lessons.length === 0 ? (
                <p className="text-sm text-muted-foreground mt-4">No lessons yet. Create one below.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {lessons.map((l) => (
                    <div key={l.id} className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
                      <div>
                        <div className="font-medium">{l.title}</div>
                        <div className="text-xs text-muted-foreground">{l.type ?? 'text'} • order {l.order}</div>
                      </div>
                      <div>
                        <a href={`/instructor/lessons/${l.id}/edit`}>
                          <Button size="sm" variant="outline">Edit</Button>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 space-y-2">
                <Label>New lesson title</Label>
                <Input value={newLessonTitle} onChange={(e) => setNewLessonTitle(e.target.value)} className="bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                <Label>Order (optional)</Label>
                <Input type="number" value={newLessonOrder ?? ''} onChange={(e) => setNewLessonOrder(e.target.value ? Number(e.target.value) : undefined)} className="bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                <div className="flex gap-2">
                  <Button onClick={createLesson} disabled={creatingLesson}>{creatingLesson ? 'Creating...' : 'Create lesson'}</Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
