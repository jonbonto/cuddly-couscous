'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { coursesApi } from '@/lib/api/courses'
import { useAuthStore } from '@/store/auth'
import type { Course } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, BookOpen, Award, Users } from 'lucide-react'
import { formatCurrency, formatDuration } from '@/lib/utils'

export default function CourseDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)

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

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      router.push('/auth/login')
      return
    }

    if (!course) return

    setEnrolling(true)
    try {
      await coursesApi.enroll(course.id)
      router.push(`/learn/${course.id}`)
    } catch (error) {
      console.error('Failed to enroll:', error)
    } finally {
      setEnrolling(false)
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
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-primary/10 to-background">
        <div className="container py-12">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="mb-4 flex items-center gap-2">
                {course.level && (
                  <Badge variant="secondary" className="capitalize">
                    {course.level}
                  </Badge>
                )}
                {course.category && (
                  <Badge variant="outline" className="capitalize">
                    {course.category}
                  </Badge>
                )}
              </div>

              <h1 className="mb-4 text-4xl font-bold">{course.title}</h1>
              
              {course.description && (
                <p className="mb-6 text-lg text-muted-foreground">{course.description}</p>
              )}

              <div className="flex items-center gap-6 text-sm">
                {course.instructor && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>Instructor: {course.instructor.full_name}</span>
                  </div>
                )}
                {course.duration && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{formatDuration(course.duration)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-1">
              <Card>
                <CardContent className="p-6">
                  <div className="relative mb-4 aspect-video overflow-hidden rounded-lg bg-muted">
                    {course.thumbnail_url ? (
                      <Image
                        src={course.thumbnail_url}
                        alt={course.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <BookOpen className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  <div className="mb-6 text-center">
                    <div className="mb-2 text-3xl font-bold">
                      {course.price && course.price > 0 ? (
                        formatCurrency(course.price, course.currency)
                      ) : (
                        <span className="text-green-600 dark:text-green-300">Free</span>
                      )}
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleEnroll}
                    disabled={enrolling || course.status !== 'published'}
                  >
                    {enrolling ? 'Enrolling...' : 'Enroll Now'}
                  </Button>

                  <div className="mt-6 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <Badge
                        variant={course.status === 'published' ? 'default' : 'secondary'}
                        className="capitalize"
                      >
                        {course.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Language</span>
                      <span className="font-medium">{course.language || 'English'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Certificate</span>
                      <div className="flex items-center gap-1">
                        <Award className="h-4 w-4" />
                        <span className="font-medium">Yes</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div className="container py-12">
        <div className="lg:pr-80">
          <h2 className="mb-6 text-2xl font-bold">What you&apos;ll learn</h2>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Course curriculum and modules will be displayed here once enrolled.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
