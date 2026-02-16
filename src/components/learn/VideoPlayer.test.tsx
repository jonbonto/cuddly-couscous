import React from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { mapVideoShortcutAction, VideoPlayer } from './VideoPlayer'

describe('mapVideoShortcutAction', () => {
  it('should map supported keyboard shortcuts to actions', () => {
    expect(mapVideoShortcutAction(' ')).toBe('toggle-play')
    expect(mapVideoShortcutAction('m')).toBe('toggle-mute')
    expect(mapVideoShortcutAction('M')).toBe('toggle-mute')
    expect(mapVideoShortcutAction('f')).toBe('fullscreen')
    expect(mapVideoShortcutAction('F')).toBe('fullscreen')
    expect(mapVideoShortcutAction('c')).toBe('toggle-captions')
    expect(mapVideoShortcutAction('C')).toBe('toggle-captions')
  })

  it('should return null for unsupported keys', () => {
    expect(mapVideoShortcutAction('Escape')).toBeNull()
    expect(mapVideoShortcutAction('ArrowRight')).toBeNull()
  })
})

describe('VideoPlayer', () => {
  it('should render captions track when captionsSrc is provided', () => {
    const html = renderToStaticMarkup(
      <VideoPlayer src="/video.mp4" title="Lesson 1" captionsSrc="/captions.vtt" />
    )

    expect(html).toContain('kind="captions"')
    expect(html).toContain('src="/captions.vtt"')
  })

  it('should include accessible labels for custom controls', () => {
    const html = renderToStaticMarkup(<VideoPlayer src="/video.mp4" title="Lesson 2" />)

    expect(html).toContain('aria-label="Play video"')
    expect(html).toContain('aria-label="Mute video"')
    expect(html).toContain('aria-label="Fullscreen video"')
  })
})
