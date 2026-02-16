'use client'

import { ChangeEvent, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Assignment } from '@/types/api'

export interface AssignmentSubmitPayload {
  content?: string
  file?: File
}

export interface AssignmentFormProps {
  assignment: Assignment
  isSubmitting?: boolean
  onSubmit: (payload: AssignmentSubmitPayload) => void | Promise<void>
}

/** Renders assignment submission form with text/file input and size guard. */
export function AssignmentForm({ assignment, isSubmitting, onSubmit }: AssignmentFormProps) {
  const [content, setContent] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  const maxFileSizeMb = assignment.max_file_size_mb ?? 10
  const maxFileSizeBytes = useMemo(() => maxFileSizeMb * 1024 * 1024, [maxFileSizeMb])

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    if (!file) {
      setSelectedFile(null)
      setFileError(null)
      return
    }

    if (file.size > maxFileSizeBytes) {
      setFileError(`File exceeds ${maxFileSizeMb}MB limit.`)
      setSelectedFile(null)
      return
    }

    setFileError(null)
    setSelectedFile(file)
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault()
        void onSubmit({
          content: content.trim().length > 0 ? content.trim() : undefined,
          file: selectedFile ?? undefined,
        })
      }}
    >
      <div>
        <h2 className="text-xl font-semibold">{assignment.title}</h2>
        {assignment.due_date ? (
          <p className="text-sm text-muted-foreground">Due: {new Date(assignment.due_date).toLocaleString()}</p>
        ) : null}
      </div>

      <p className="text-sm text-muted-foreground">{assignment.description}</p>

      <div className="space-y-2">
        <label htmlFor="assignment-content" className="text-sm font-medium">
          Submission text
        </label>
        <textarea
          id="assignment-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="min-h-[180px] w-full rounded-md border bg-background px-3 py-2 text-sm"
          placeholder="Explain your solution, approach, and notes..."
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="assignment-file" className="text-sm font-medium">
          Upload file (max {maxFileSizeMb}MB)
        </label>
        <input id="assignment-file" type="file" onChange={handleFileChange} className="block w-full text-sm" />

        {selectedFile ? (
          <p className="text-sm text-muted-foreground">Selected: {selectedFile.name}</p>
        ) : null}
        {fileError ? <p className="text-sm text-red-600">{fileError}</p> : null}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={Boolean(isSubmitting) || Boolean(fileError)}>
          {isSubmitting ? 'Submitting...' : 'Submit assignment'}
        </Button>
      </div>
    </form>
  )
}
