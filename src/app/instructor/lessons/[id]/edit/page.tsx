'use client'

import { useParams } from 'next/navigation'
import { LessonForm } from '@/components/instructor/LessonForm'

export default function EditLessonPage() {
  const params = useParams<{ id: string }>()
  const lessonId = params.id

  return (
    <div className="container max-w-3xl py-8">
      <LessonForm lessonId={lessonId} lessonTitle="Edit Lesson" />
    </div>
  )
}
