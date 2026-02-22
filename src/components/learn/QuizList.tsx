'use client'

import React from 'react'
import Link from 'next/link'
import type { Quiz } from '@/types/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface QuizListProps {
  courseId: string
  quizzes?: (Quiz & { number_attempts: number; score: number })[] | null
  recentQuizId?: string | undefined
  recentScore?: number | undefined
}

export function QuizList({ courseId, quizzes, recentQuizId, recentScore }: QuizListProps) {
  if (!quizzes || quizzes.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quizzes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {quizzes.map((q) => {
            const exhausted = typeof q.max_attempts === 'number' && q.number_attempts >= (q.max_attempts ?? 0)
            return (
              <div key={q.id} className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{q.title}</div>
                  <div className="text-sm text-muted-foreground">Passing score: {q.passing_score}%</div>
                  {typeof q.score === 'number' ? (
                    <div className="text-sm text-muted-foreground">High score: <span className="font-semibold">{q.score}%</span></div>
                  ) : null}
                  {recentQuizId === String(q.id) && typeof recentScore === 'number' ? (
                    <div className="text-sm text-muted-foreground">Your recent score: <span className="font-semibold">{recentScore}%</span></div>
                  ) : null}
                </div>

                <div>
                  {exhausted ? (
                    <div className="text-sm text-amber-600">Max attempts reached</div>
                  ) : (
                    <Link href={`/learn/${courseId}/quiz/${q.id}`}>
                      <Button size="sm">Take quiz</Button>
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
