import Link from 'next/link'
import Image from 'next/image'
import type { Course } from '@/types/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, BookOpen, Star } from 'lucide-react'
import { formatCurrency, formatDuration } from '@/lib/utils'

interface CourseCardProps {
  course: Course
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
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

      <CardHeader>
        <div className="mb-2 flex items-center justify-between">
          {course.level && (
            <Badge variant="secondary" className="capitalize">
              {course.level}
            </Badge>
          )}
          {course.price && course.price > 0 ? (
            <span className="font-semibold">
              {formatCurrency(course.price, course.currency)}
            </span>
          ) : (
            <span className="font-semibold text-green-600 dark:text-green-300">Free</span>
          )}
        </div>

        <CardTitle className="line-clamp-2">{course.title}</CardTitle>
        {course.description && (
          <CardDescription className="line-clamp-2">{course.description}</CardDescription>
        )}
      </CardHeader>

      <CardContent>
        <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
          {course.duration && (
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{formatDuration(course.duration)}</span>
            </div>
          )}
          {course.instructor && (
            <div className="flex items-center gap-1">
              <span>by {course.instructor.full_name}</span>
            </div>
          )}
        </div>

        <Link href={`/courses/${course.id}`}>
          <Button className="w-full">View Course</Button>
        </Link>
      </CardContent>
    </Card>
  )
}
