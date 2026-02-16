import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProgressSyncController, ProgressSyncMessage } from './useProgressSync'

class FakeProgressChannel {
  private listeners: Array<(event: MessageEvent<ProgressSyncMessage>) => void> = []
  postedMessages: ProgressSyncMessage[] = []
  closed = false

  postMessage(message: ProgressSyncMessage) {
    this.postedMessages.push(message)
  }

  addEventListener(type: 'message', listener: (event: MessageEvent<ProgressSyncMessage>) => void) {
    if (type === 'message') {
      this.listeners.push(listener)
    }
  }

  removeEventListener(type: 'message', listener: (event: MessageEvent<ProgressSyncMessage>) => void) {
    if (type !== 'message') return
    this.listeners = this.listeners.filter((registeredListener) => registeredListener !== listener)
  }

  close() {
    this.closed = true
  }

  emit(message: ProgressSyncMessage) {
    const event = { data: message } as MessageEvent<ProgressSyncMessage>
    this.listeners.forEach((listener) => listener(event))
  }
}

describe('ProgressSyncController', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('should debounce persistence and persist latest position after 5 seconds', () => {
    const fakeChannel = new FakeProgressChannel()
    const persistSpy = vi.fn()

    const controller = new ProgressSyncController({
      lessonId: 'lesson-1',
      onPersistProgress: persistSpy,
      channelFactory: () => fakeChannel,
    })

    controller.publishProgress(25)
    controller.publishProgress(65)

    vi.advanceTimersByTime(4900)
    expect(persistSpy).not.toHaveBeenCalled()

    vi.advanceTimersByTime(100)
    expect(persistSpy).toHaveBeenCalledTimes(1)
    expect(persistSpy).toHaveBeenCalledWith(65)

    controller.dispose()
  })

  it('should sync remote progress updates for the same lesson', () => {
    const fakeChannel = new FakeProgressChannel()
    const remoteProgressSpy = vi.fn()

    const controller = new ProgressSyncController({
      lessonId: 'lesson-42',
      onRemoteProgress: remoteProgressSpy,
      channelFactory: () => fakeChannel,
    })

    fakeChannel.emit({
      lessonId: 'lesson-42',
      positionSeconds: 120,
      timestamp: Date.now(),
    })

    expect(remoteProgressSpy).toHaveBeenCalledTimes(1)
    expect(remoteProgressSpy).toHaveBeenCalledWith(120)

    controller.dispose()
  })

  it('should ignore remote progress updates for other lessons', () => {
    const fakeChannel = new FakeProgressChannel()
    const remoteProgressSpy = vi.fn()

    const controller = new ProgressSyncController({
      lessonId: 'lesson-local',
      onRemoteProgress: remoteProgressSpy,
      channelFactory: () => fakeChannel,
    })

    fakeChannel.emit({
      lessonId: 'lesson-other',
      positionSeconds: 300,
      timestamp: Date.now(),
    })

    expect(remoteProgressSpy).not.toHaveBeenCalled()

    controller.dispose()
  })
})
