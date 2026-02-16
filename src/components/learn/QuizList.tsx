'use client'

import React from 'react'
import Link from 'next/link'
import type { Quiz } from '@/types/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface QuizListProps {
  courseId: string
  quizzes?: Quiz[] | null
}

export function QuizList({ courseId, quizzes }: QuizListProps) {
  if (!quizzes || quizzes.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quizzes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {quizzes.map((q) => (
            <div key={q.id} className="flex items-center justify-between">
              <div>
                <div className="font-medium">{q.title}</div>
                <div className="text-sm text-muted-foreground">Passing score: {q.passing_score}%</div>
              </div>
              <Link href={`/learn/${courseId}/quiz/${q.id}`}>
                <Button size="sm">Take quiz</Button>
              </Link>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
