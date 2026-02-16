import { useEffect, useMemo } from 'react'

export interface ProgressSyncMessage {
  lessonId: string
  positionSeconds: number
  timestamp: number
}

export interface ProgressSyncOptions {
  lessonId: string
  onRemoteProgress?: (positionSeconds: number) => void
  onPersistProgress?: (positionSeconds: number) => void | Promise<void>
  debounceMs?: number
  channelName?: string
}

export interface ProgressSyncChannel {
  postMessage: (message: ProgressSyncMessage) => void
  addEventListener: (
    type: 'message',
    listener: (event: MessageEvent<ProgressSyncMessage>) => void
  ) => void
  removeEventListener: (
    type: 'message',
    listener: (event: MessageEvent<ProgressSyncMessage>) => void
  ) => void
  close: () => void
}

export interface ProgressSyncControllerOptions extends ProgressSyncOptions {
  channelFactory?: (channelName: string) => ProgressSyncChannel | null
}

export class ProgressSyncController {
  private readonly lessonId: string
  private readonly debounceMs: number
  private readonly onRemoteProgress?: (positionSeconds: number) => void
  private readonly onPersistProgress?: (positionSeconds: number) => void | Promise<void>
  private readonly channel: ProgressSyncChannel | null
  private debounceTimer: ReturnType<typeof setTimeout> | null = null
  private pendingPositionSeconds: number | null = null

  constructor(options: ProgressSyncControllerOptions) {
    this.lessonId = options.lessonId
    this.debounceMs = options.debounceMs ?? 5000
    this.onRemoteProgress = options.onRemoteProgress
    this.onPersistProgress = options.onPersistProgress

    const channelName = options.channelName ?? 'learn-progress-sync'
    const defaultFactory = (name: string): ProgressSyncChannel | null => {
      if (typeof BroadcastChannel === 'undefined') return null
      return new BroadcastChannel(name) as ProgressSyncChannel
    }

    const channelFactory = options.channelFactory ?? defaultFactory
    this.channel = channelFactory(channelName)
    this.channel?.addEventListener('message', this.handleChannelMessage)
  }

  publishProgress(positionSeconds: number) {
    this.pendingPositionSeconds = positionSeconds

    const message: ProgressSyncMessage = {
      lessonId: this.lessonId,
      positionSeconds,
      timestamp: Date.now(),
    }

    this.channel?.postMessage(message)
    this.schedulePersist(positionSeconds)
  }

  flush() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = null
    }

    if (this.pendingPositionSeconds === null) return
    const positionSeconds = this.pendingPositionSeconds
    this.pendingPositionSeconds = null
    void this.onPersistProgress?.(positionSeconds)
  }

  dispose() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = null
    }
    this.channel?.removeEventListener('message', this.handleChannelMessage)
    this.channel?.close()
  }

  private schedulePersist(positionSeconds: number) {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
    }

    // PERF: Debounce progress persistence to reduce API write frequency during scrubbing.
    this.debounceTimer = setTimeout(() => {
      void this.onPersistProgress?.(positionSeconds)
      this.pendingPositionSeconds = null
      this.debounceTimer = null
    }, this.debounceMs)
  }

  private handleChannelMessage = (event: MessageEvent<ProgressSyncMessage>) => {
    const message = event.data
    if (!message || message.lessonId !== this.lessonId) return
    this.onRemoteProgress?.(message.positionSeconds)
  }
}

/** Synchronizes lesson progress across tabs and debounces persistence updates. */
export function useProgressSync(options: ProgressSyncOptions) {
  const controller = useMemo(
    () =>
      new ProgressSyncController({
        lessonId: options.lessonId,
        onRemoteProgress: options.onRemoteProgress,
        onPersistProgress: options.onPersistProgress,
        debounceMs: options.debounceMs,
        channelName: options.channelName,
      }),
    [
      options.channelName,
      options.debounceMs,
      options.lessonId,
      options.onPersistProgress,
      options.onRemoteProgress,
    ]
  )

  useEffect(() => {
    return () => {
      controller.dispose()
    }
  }, [controller])

  return {
    publishProgress: (positionSeconds: number) => {
      controller.publishProgress(positionSeconds)
    },
    flushProgress: () => {
      controller.flush()
    },
  }
}
