'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { coursesApi } from '@/lib/api/courses'
import type { Course } from '@/types/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react'

export default function LearnPage() {
  const params = useParams()
  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      loadCourse(params.id as string)
    }
  }, [params.id])

  const loadCourse = async (id: string) => {
    setLoading(true)
    try {
      const data = await coursesApi.getById(id)
      setCourse(data)
    } catch (error) {
      console.error('Failed to load course:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-8">
        <div className="h-[600px] animate-pulse rounded-lg bg-muted" />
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
    <div className="flex min-h-screen">
      {/* Sidebar - Course Content */}
      <div className="w-80 border-r bg-muted/30 p-6">
        <h2 className="mb-4 text-lg font-semibold">Course Content</h2>
        <div className="space-y-2">
          {/* Placeholder for modules and lessons */}
          <div className="rounded-lg border bg-background p-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Introduction</span>
            </div>
          </div>
          <div className="rounded-lg border bg-background p-3">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded-full border-2" />
              <span className="text-sm font-medium">Getting Started</span>
            </div>
          </div>
          <div className="rounded-lg border bg-background p-3">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded-full border-2" />
              <span className="text-sm font-medium">Advanced Topics</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1">
        <div className="border-b bg-background p-4">
          <h1 className="text-xl font-semibold">{course.title}</h1>
        </div>

        <div className="p-8">
          {/* Video Player Placeholder */}
          <Card className="mb-8">
            <div className="aspect-video bg-muted flex items-center justify-center">
              <div className="text-center">
                <div className="mb-4 text-4xl">🎥</div>
                <p className="text-muted-foreground">Video player will be displayed here</p>
                <p className="text-sm text-muted-foreground">
                  Integration with Video.js or Plyr for adaptive streaming
                </p>
              </div>
            </div>
          </Card>

          {/* Lesson Content */}
          <Card>
            <CardContent className="p-6">
              <h2 className="mb-4 text-2xl font-bold">Lesson Title</h2>
              <div className="prose max-w-none">
                <p className="text-muted-foreground">
                  Lesson content will be displayed here. This can include text, images, code
                  snippets, and other rich media content.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="mt-8 flex items-center justify-between">
            <Button variant="outline" disabled>
              <ChevronLeft className="mr-2 h-4 w-4" />
              Previous Lesson
            </Button>
            <Button>
              Next Lesson
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
