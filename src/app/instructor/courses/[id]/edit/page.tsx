'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { coursesApi } from '@/lib/api/courses'
import type { Course, CourseLevel } from '@/types/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { CourseManagePanels } from '@/components/instructor/CourseManagePanels'

const courseSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  category: z.string().min(1, 'Category is required'),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  language: z.string().default('en'),
  price: z.coerce.number().min(0, 'Price must be 0 or greater'),
  thumbnail_url: z.string().url().optional().or(z.literal('')),
})

type CourseFormData = z.infer<typeof courseSchema>

export default function EditCoursePage() {
  const params = useParams()
  const router = useRouter()
  const [course, setCourse] = useState<Course | null>(null)
  const [overviewModules, setOverviewModules] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCreatingModule, setIsCreatingModule] = useState(false)
  const [newModuleTitle, setNewModuleTitle] = useState('')
  const [newModuleOrder, setNewModuleOrder] = useState<number | undefined>(undefined)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
  })

  useEffect(() => {
    if (params.id) {
      void loadCourse(params.id as string)
      void loadOverviewModules(params.id as string)
    }
  }, [params.id])

  const loadCourse = async (id: string) => {
    setLoading(true)
    try {
      const data = await coursesApi.getById(id)
      setCourse(data)
      reset({
        title: data.title,
        description: data.description || '',
        category: data.category,
        level: data.level as CourseLevel,
        language: data.language || 'en',
        price: data.price || 0,
        thumbnail_url: data.thumbnail_url || '',
      })
    } catch (error) {
      console.error('Failed to load course:', error)
      setError('Failed to load course')
    } finally {
      setLoading(false)
    }
  }

  const loadOverviewModules = async (courseId: string) => {
    try {
      const overview = await (await import('@/lib/api/learn')).learnApi.getCourseOverview(courseId)
      setOverviewModules(overview.modules ?? [])
    } catch (err) {
      // non-blocking
      console.warn('Failed to load overview modules', err)
    }
  }

  const onSubmit = async (data: CourseFormData) => {
    if (!course) return

    setIsSubmitting(true)
    setError('')

    try {
      await coursesApi.update(course.id, {
        title: data.title,
        description: data.description,
        category: data.category,
        level: data.level as CourseLevel,
        language: data.language,
        price: data.price,
        thumbnail_url: data.thumbnail_url || undefined,
      })

      router.push('/instructor')
    } catch (err) {
      setError('Failed to update course. Please try again.')
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePublish = async () => {
    if (!course) return

    try {
      await coursesApi.publish(course.id)
      router.push('/instructor')
    } catch (err) {
      setError('Failed to publish course')
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className="container py-8">
        <div className="h-96 animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-bold">Course not found</h1>
      </div>
    )
  }

  return (
    <div className="container max-w-3xl py-8">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/instructor">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
        {course.status === 'draft' && (
          <Button onClick={handlePublish}>Publish Course</Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit Course</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="rounded-md bg-destructive/10 dark:bg-destructive/20 p-3 text-sm text-destructive dark:text-destructive-foreground">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Course Title</Label>
              <Input id="title" {...register('title')} />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                {...register('description')}
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" {...register('category')} />
                {errors.category && (
                  <p className="text-sm text-destructive">{errors.category.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="level">Level</Label>
                <select
                  id="level"
                  {...register('level')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                {errors.level && (
                  <p className="text-sm text-destructive">{errors.level.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price">Price (USD)</Label>
                <Input id="price" type="number" step="0.01" {...register('price')} />
                {errors.price && (
                  <p className="text-sm text-destructive">{errors.price.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Input id="language" {...register('language')} />
                {errors.language && (
                  <p className="text-sm text-destructive">{errors.language.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="thumbnail_url">Thumbnail URL (optional)</Label>
              <Input id="thumbnail_url" {...register('thumbnail_url')} />
              {errors.thumbnail_url && (
                <p className="text-sm text-destructive">{errors.thumbnail_url.message}</p>
              )}
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting} className="flex-1">
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
              <Link href="/instructor" className="flex-1">
                <Button type="button" variant="outline" className="w-full">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <CourseManagePanels
        course={course}
        overviewModules={overviewModules}
        isCreatingModule={isCreatingModule}
        newModuleTitle={newModuleTitle}
        newModuleOrder={newModuleOrder}
        onChangeNewModuleTitle={(v) => setNewModuleTitle(v)}
        onChangeNewModuleOrder={(v) => setNewModuleOrder(v)}
        onStartCreateModule={() => setIsCreatingModule(true)}
        onCancelCreateModule={() => { setIsCreatingModule(false); setNewModuleTitle(''); setNewModuleOrder(undefined) }}
        onAddModule={async () => {
          if (!course) return
          setIsCreatingModule(true)
          try {
            const { modulesApi } = await import('@/lib/api/modules')
            await modulesApi.create(course.id, { title: newModuleTitle, order: newModuleOrder })
            setNewModuleTitle('')
            setNewModuleOrder(undefined)
            await loadOverviewModules(course.id)
          } catch (err) {
            console.error('Failed to create module', err)
          } finally {
            setIsCreatingModule(false)
          }
        }}
      />
    </div>
  )
}
