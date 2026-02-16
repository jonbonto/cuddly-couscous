'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuthStore } from '@/store/auth'
import { enrollmentsApi } from '@/lib/api/enrollments'
import type { Enrollment } from '@/types/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, Clock, Award } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadEnrollments()
    }
  }, [user])

  const loadEnrollments = async () => {
    setLoading(true)
    try {
      const response = await enrollmentsApi.list({ includeCourse: true })
      const items = response.data || []

      // Enrich enrollments with progress in parallel (best-effort)
      const enriched = await Promise.all(
        items.map(async (enr) => {
          try {
            const prog = await enrollmentsApi.getProgress(enr.id)
            return { ...enr, progress: prog.progress_percentage }
          } catch (err) {
            // if progress endpoint fails, return enrollment as-is
            return enr
          }
        })
      )

      setEnrollments(enriched)
    } catch (error) {
      console.error('Failed to load enrollments:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="container py-20 text-center">
        <h1 className="mb-4 text-2xl font-bold">Please log in to view your dashboard</h1>
        <Link href="/auth/login">
          <Button>Login</Button>
        </Link>
      </div>
    )
  }

  const activeEnrollments = enrollments.filter((e) => e.status === 'active')
  const completedEnrollments = enrollments.filter((e) => e.status === 'completed')

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="mb-2 text-4xl font-bold">Welcome back, {user.full_name}!</h1>
        <p className="text-lg text-muted-foreground">Continue your learning journey</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Courses in Progress</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeEnrollments.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Courses</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedEnrollments.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">--</div>
          </CardContent>
        </Card>
      </div>

      {/* Active Courses */}
      <div className="mb-8">
        <h2 className="mb-4 text-2xl font-bold">Continue Learning</h2>
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : activeEnrollments.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeEnrollments.map((enrollment) => (
              <Card key={enrollment.id}>
                <CardHeader>
                  <CardTitle className="line-clamp-1">
                    {enrollment.course?.title || 'Course'}
                  </CardTitle>
                  <CardDescription>
                    Enrolled on {formatDate(enrollment.enrolled_at)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {enrollment.progress ? (
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>Progress</span>
                        <span className="font-medium">{enrollment.progress}%</span>
                      </div>
                      <div className="mt-2 h-2 w-full rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${Math.max(0, Math.min(100, enrollment.progress))}%` }}
                        />
                      </div>
                    </div>
                  ) : null}

                  <Link href={`/learn/${enrollment.course_id}`}>
                    <Button className="w-full">Continue</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="mb-4 text-muted-foreground">
                You haven&apos;t enrolled in any courses yet
              </p>
              <Link href="/courses">
                <Button>Browse Courses</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Completed Courses */}
      {completedEnrollments.length > 0 && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">Completed Courses</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {completedEnrollments.map((enrollment) => (
              <Card key={enrollment.id}>
                <CardHeader>
                  <CardTitle className="line-clamp-1">
                    {enrollment.course?.title || 'Course'}
                  </CardTitle>
                  <CardDescription>
                    Completed on {enrollment.completed_at && formatDate(enrollment.completed_at)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={`/learn/${enrollment.course_id}`}>
                    <Button variant="outline" className="w-full">
                      Review
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
