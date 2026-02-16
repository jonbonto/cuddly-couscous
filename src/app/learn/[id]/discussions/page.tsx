'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DiscussionThread } from '@/components/learn/DiscussionThread'
import { discussionsApi } from '@/lib/api/discussions'
import type { Comment, Discussion } from '@/types/api'

export default function DiscussionsPage() {
  const params = useParams()
  const courseId = params.id as string

  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [selectedDiscussion, setSelectedDiscussion] = useState<Discussion | null>(null)
  const [commentsByThread, setCommentsByThread] = useState<Record<string, Comment[]>>({})
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')

  useEffect(() => {
    const loadDiscussions = async () => {
      setLoading(true)
      setErrorMessage(null)
      try {
        const response = await discussionsApi.listDiscussions(courseId, { limit: 20, offset: 0 })
        const discussionList = response.data ?? []
        setDiscussions(discussionList)
        setSelectedDiscussion(discussionList[0] ?? null)
      } catch (error) {
        console.error('Failed to load discussions:', error)
        setErrorMessage('Unable to load discussions')
      } finally {
        setLoading(false)
      }
    }

    if (courseId) {
      void loadDiscussions()
    }
  }, [courseId])

  const handleCreateDiscussion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const title = newTitle.trim()
    const content = newContent.trim()
    if (!title || !content) return

    try {
      const created = await discussionsApi.createDiscussion(courseId, { title, content })
      setDiscussions((current) => [created, ...current])
      setSelectedDiscussion(created)
      setNewTitle('')
      setNewContent('')
    } catch (error) {
      console.error('Failed to create discussion:', error)
      setErrorMessage('Failed to create discussion')
    }
  }

  const handleCreateComment = async (content: string) => {
    if (!selectedDiscussion) return

    try {
      const created = await discussionsApi.createComment(selectedDiscussion.id, { content })
      setCommentsByThread((current) => ({
        ...current,
        [selectedDiscussion.id]: [...(current[selectedDiscussion.id] ?? []), created],
      }))
    } catch (error) {
      console.error('Failed to create comment:', error)
      setErrorMessage('Failed to create comment')
    }
  }

  const handleCloseDiscussion = async () => {
    if (!selectedDiscussion) return

    try {
      const closed = await discussionsApi.closeDiscussion(selectedDiscussion.id)
      setSelectedDiscussion(closed)
      setDiscussions((current) =>
        current.map((discussion) => (discussion.id === closed.id ? closed : discussion))
      )
    } catch (error) {
      console.error('Failed to close discussion:', error)
      setErrorMessage('Failed to close discussion')
    }
  }

  if (loading) {
    return (
      <div className="container py-8">
        <div className="h-[480px] animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  return (
    <div className="container grid gap-6 py-8 lg:grid-cols-[320px_1fr]">
      <Card>
        <CardContent className="space-y-4 p-4">
          <h2 className="text-lg font-semibold">Discussions</h2>
          {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}

          <form onSubmit={(event) => void handleCreateDiscussion(event)} className="space-y-2">
            <input
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              placeholder="Thread title"
            />
            <textarea
              value={newContent}
              onChange={(event) => setNewContent(event.target.value)}
              className="min-h-[90px] w-full rounded-md border bg-background px-3 py-2 text-sm"
              placeholder="Ask your question"
            />
            <Button type="submit" className="w-full">
              Create thread
            </Button>
          </form>

          <div className="space-y-2">
            {discussions.map((discussion) => (
              <button
                key={discussion.id}
                type="button"
                onClick={() => setSelectedDiscussion(discussion)}
                className={`w-full rounded-md border px-3 py-2 text-left text-sm ${
                  selectedDiscussion?.id === discussion.id ? 'border-primary bg-primary/10' : ''
                }`}
              >
                <p className="font-medium">{discussion.title}</p>
                <p className="text-xs text-muted-foreground">
                  {discussion.comments_count ?? 0} comments{discussion.is_closed ? ' • Closed' : ''}
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedDiscussion ? (
        <DiscussionThread
          discussion={selectedDiscussion}
          comments={commentsByThread[selectedDiscussion.id] ?? []}
          canClose
          onClose={handleCloseDiscussion}
          onCreateComment={handleCreateComment}
        />
      ) : (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            Select a discussion to view details.
          </CardContent>
        </Card>
      )}
    </div>
  )
}
