'use client'

import { FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Comment, Discussion } from '@/types/api'

export interface DiscussionThreadProps {
  discussion: Discussion
  comments: Comment[]
  canClose?: boolean
  onClose?: () => void | Promise<void>
  onCreateComment?: (content: string) => void | Promise<void>
}

/** Renders a discussion thread with comments and optional close/comment actions. */
export function DiscussionThread({
  discussion,
  comments,
  canClose,
  onClose,
  onCreateComment,
}: DiscussionThreadProps) {
  const [commentContent, setCommentContent] = useState('')

  const handleCommentSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = commentContent.trim()
    if (!value) return
    await onCreateComment?.(value)
    setCommentContent('')
  }

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{discussion.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{discussion.content}</p>
        </div>

        {canClose && !discussion.is_closed ? (
          <Button type="button" variant="outline" onClick={() => void onClose?.()}>
            Close thread
          </Button>
        ) : null}
      </div>

      <div className="space-y-3">
        {comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="rounded-md border bg-muted/20 p-3">
              <p className="text-sm">{comment.content}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {comment.user?.full_name ?? 'Learner'} ·{' '}
                {new Date(comment.created_at).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>

      {!discussion.is_closed ? (
        <form onSubmit={(event) => void handleCommentSubmit(event)} className="space-y-3">
          <textarea
            value={commentContent}
            onChange={(event) => setCommentContent(event.target.value)}
            className="min-h-[100px] w-full rounded-md border bg-background px-3 py-2 text-sm"
            placeholder="Write your comment..."
          />
          <div className="flex justify-end">
            <Button type="submit">Post comment</Button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">This discussion is closed.</p>
      )}
    </div>
  )
}
