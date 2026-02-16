'use client'

import React from 'react'
import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Maximize2, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface VideoPlayerProps {
  src: string
  title: string
  poster?: string
  captionsSrc?: string
  className?: string
  onEnded?: () => void
  onProgress?: (positionSeconds: number) => void
}

export type VideoShortcutAction =
  | 'toggle-play'
  | 'toggle-mute'
  | 'fullscreen'
  | 'toggle-captions'
  | null

/** Maps supported keyboard shortcuts to video actions. */
export function mapVideoShortcutAction(key: string): VideoShortcutAction {
  if (key === ' ' || key.toLowerCase() === 'k') return 'toggle-play'
  if (key.toLowerCase() === 'm') return 'toggle-mute'
  if (key.toLowerCase() === 'f') return 'fullscreen'
  if (key.toLowerCase() === 'c') return 'toggle-captions'
  return null
}

/** Renders a keyboard-accessible video player with optional caption track support. */
export function VideoPlayer({
  src,
  title,
  poster,
  captionsSrc,
  className,
  onEnded,
  onProgress,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [captionsEnabled, setCaptionsEnabled] = useState(Boolean(captionsSrc))

  useEffect(() => {
    setCaptionsEnabled(Boolean(captionsSrc))
  }, [captionsSrc])

  useEffect(() => {
    const videoElement = videoRef.current
    if (!videoElement || !onProgress) return

    const onTimeUpdate = () => {
      onProgress(videoElement.currentTime)
    }

    videoElement.addEventListener('timeupdate', onTimeUpdate)
    return () => {
      videoElement.removeEventListener('timeupdate', onTimeUpdate)
    }
  }, [onProgress])

  const captionsLabel = useMemo(() => `${title} captions`, [title])

  const togglePlay = async () => {
    const videoElement = videoRef.current
    if (!videoElement) return

    if (videoElement.paused) {
      await videoElement.play()
      setIsPlaying(true)
      return
    }

    videoElement.pause()
    setIsPlaying(false)
  }

  const toggleMute = () => {
    const videoElement = videoRef.current
    if (!videoElement) return
    videoElement.muted = !videoElement.muted
    setIsMuted(videoElement.muted)
  }

  const toggleFullscreen = async () => {
    const videoElement = videoRef.current
    if (!videoElement) return
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    if (videoElement.requestFullscreen) {
      await videoElement.requestFullscreen()
    }
  }

  const toggleCaptions = () => {
    const videoElement = videoRef.current
    if (!videoElement || videoElement.textTracks.length === 0) return

    const firstTrack = videoElement.textTracks[0]
    const nextEnabled = !captionsEnabled
    firstTrack.mode = nextEnabled ? 'showing' : 'hidden'
    setCaptionsEnabled(nextEnabled)
  }

  const handleShortcut = async (event: KeyboardEvent<HTMLDivElement>) => {
    const action = mapVideoShortcutAction(event.key)
    if (!action) return
    event.preventDefault()

    if (action === 'toggle-play') {
      await togglePlay()
      return
    }

    if (action === 'toggle-mute') {
      toggleMute()
      return
    }

    if (action === 'toggle-captions') {
      toggleCaptions()
      return
    }

    await toggleFullscreen()
  }

  return (
    <div
      className={cn('rounded-lg border bg-background p-3', className)}
      tabIndex={0}
      onKeyDown={(event) => {
        void handleShortcut(event)
      }}
      aria-label={`${title} video player`}
    >
      <video
        ref={videoRef}
        className="aspect-video w-full rounded-md bg-black"
        src={src}
        poster={poster}
        controls
        onEnded={onEnded}
      >
        {captionsSrc ? <track kind="captions" src={captionsSrc} label={captionsLabel} default /> : null}
      </video>

      <div className="mt-3 flex items-center gap-2" role="group" aria-label="Video controls">
        <button
          type="button"
          onClick={() => {
            void togglePlay()
          }}
          className="inline-flex items-center rounded-md border px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
        >
          {isPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          className="inline-flex items-center rounded-md border px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={isMuted ? 'Unmute video' : 'Mute video'}
        >
          {isMuted ? <VolumeX className="mr-2 h-4 w-4" /> : <Volume2 className="mr-2 h-4 w-4" />}
          {isMuted ? 'Unmute' : 'Mute'}
        </button>

        <button
          type="button"
          onClick={() => {
            void toggleFullscreen()
          }}
          className="inline-flex items-center rounded-md border px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Fullscreen video"
        >
          <Maximize2 className="mr-2 h-4 w-4" />
          Fullscreen
        </button>
      </div>
    </div>
  )
}
