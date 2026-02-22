'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { quizzesApi } from '@/lib/api/quizzes'
import { modulesApi } from '@/lib/api/modules'
import { QuizEditor } from '@/components/instructor/QuizEditor'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

export default function CreateQuizPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.id as string
  const searchParams = useSearchParams()
  const paramModuleId = searchParams.get('moduleId')

  const [modules, setModules] = useState<Array<any>>([])
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(paramModuleId)
  const [loadingModules, setLoadingModules] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoadingModules(true)
      try {
        const list = await modulesApi.listByCourse(courseId)
        setModules(list)
        // if there's a moduleId param, keep it; otherwise preselect first module if available
        if (!paramModuleId && list.length > 0) setSelectedModuleId(list[0].id as string)
      } catch (err) {
        console.error('Failed to load modules', err)
      } finally {
        setLoadingModules(false)
      }
    }

    void load()
  }, [courseId, paramModuleId])

  const handleSave = async (payload: any) => {
    const moduleId = selectedModuleId ?? paramModuleId
    if (!moduleId) {
      setError('Module is required to create a quiz. Create a module first or choose one from the dropdown.')
      return
    }

    setSaving(true)
    setError(null)
    try {
      const created = await quizzesApi.create(courseId, moduleId, payload)
      router.push(`/instructor/quizzes/${created.id}/edit`)
    } catch (err) {
      console.error(err)
      setError('Failed to create quiz')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container max-w-3xl py-8">
      <Card>
        <CardContent>
          <h1 className="text-2xl font-bold mb-4">Create quiz</h1>
          {error ? <div className="text-sm text-destructive mb-4">{error}</div> : null}

          {/* Module selector shown when no moduleId param is provided (or to change target module) */}
          {!paramModuleId ? (
            <div className="mb-4">
              <Label>Module</Label>
              {loadingModules ? (
                <div className="text-sm text-muted-foreground">Loading modules…</div>
              ) : modules.length === 0 ? (
                <div className="text-sm text-muted-foreground">No modules found — add a module before creating a quiz.</div>
              ) : (
                <select
                  id="module-select"
                  value={selectedModuleId ?? ''}
                  onChange={(e) => setSelectedModuleId(e.target.value || null)}
                  className="w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                >
                  {modules.map((m: any) => (
                    <option key={m.id} value={m.id}>{m.title}</option>
                  ))}
                </select>
              )}
            </div>
          ) : null}

          <QuizEditor onSave={handleSave} isSaving={saving} />
        </CardContent>
      </Card>
    </div>
  )
}
