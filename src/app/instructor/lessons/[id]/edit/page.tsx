'use client'

import React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { LessonForm } from '@/components/instructor/LessonForm'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default function EditLessonPage() {
  const params = useParams<{ id: string }>()
  const lessonId = params.id
  const router = useRouter()

  return (
    <div className="container max-w-3xl py-8">
      <div className="mb-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()} aria-label="Back">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>
      <LessonForm lessonId={lessonId} lessonTitle="Edit Lesson" />
    </div>
  )
}
