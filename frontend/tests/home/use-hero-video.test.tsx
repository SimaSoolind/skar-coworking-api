// Tester för videon på startsidan (useHeroVideo): spelar, står still vid minskad rörelse, pausas vid klick
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useHeroVideo } from '../../src/hooks/home/useHeroVideo'

const mockReducedMotion = (isReduced: boolean) => {
  const matchMedia = vi.fn(() => ({ matches: isReduced }))
  vi.stubGlobal('matchMedia', matchMedia)
}

describe('useHeroVideo', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('Givet vanlig rörelse, när hooken startar, så spelar videon och knappen säger Pausa video', () => {
    mockReducedMotion(false)
    const hook = renderHook(() => useHeroVideo({ current: null }))

    expect(hook.result.current.isPaused).toBe(false)
    expect(hook.result.current.buttonLabel).toBe('Pausa video')
    expect(hook.result.current.iconPath).toBe('/icons/pause.svg')
  })

  it('Givet minskad rörelse, när hooken startar, så står videon still och knappen säger Spela video', () => {
    mockReducedMotion(true)
    const hook = renderHook(() => useHeroVideo({ current: null }))

    expect(hook.result.current.isPaused).toBe(true)
    expect(hook.result.current.buttonLabel).toBe('Spela video')
    expect(hook.result.current.iconPath).toBe('/icons/play.svg')
  })

  it('Givet en spelande video, när togglePause anropas, så pausas den', () => {
    mockReducedMotion(false)
    const hook = renderHook(() => useHeroVideo({ current: null }))

    act(() => hook.result.current.togglePause())

    expect(hook.result.current.isPaused).toBe(true)
    expect(hook.result.current.buttonLabel).toBe('Spela video')
  })

  it('Givet en video, när togglePause anropas, så anropas video.pause()', () => {
    mockReducedMotion(false)
    const fakeVideo = { pause: vi.fn(), play: vi.fn(() => Promise.resolve()) }
    // Varför "as unknown as": låtsas-videon har bara play och pause
    const videoRef = { current: fakeVideo as unknown as HTMLVideoElement }
    const hook = renderHook(() => useHeroVideo(videoRef))

    expect(fakeVideo.play).toHaveBeenCalled()
    act(() => hook.result.current.togglePause())

    expect(fakeVideo.pause).toHaveBeenCalled()
  })

  it('Givet att webbläsaren stoppar uppspelningen, när videon startar, så visas Spela video', async () => {
    mockReducedMotion(false)
    const fakeVideo = { pause: vi.fn(), play: vi.fn(() => Promise.reject(new Error('stoppad'))) }
    // Varför "as unknown as": låtsas-videon har bara play och pause
    const videoRef = { current: fakeVideo as unknown as HTMLVideoElement }
    const hook = renderHook(() => useHeroVideo(videoRef))

    await act(async () => {
      await Promise.resolve()
    })

    expect(hook.result.current.isPaused).toBe(true)
    expect(hook.result.current.buttonLabel).toBe('Spela video')
  })
})
