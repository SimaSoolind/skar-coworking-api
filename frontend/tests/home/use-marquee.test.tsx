// Tester för useMarquee: den rullande texten på startsidan
import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useMarquee } from '../../src/hooks/home/useMarquee'

describe('useMarquee', () => {
  it('Givet 7 rum, när hooken startar, så ingår 7 rum i orden och texten är inte pausad', () => {
    const hook = renderHook(() => useMarquee(7))

    expect(hook.result.current.items).toEqual([
      'Boka på sekunder',
      'Inga dubbelbokningar',
      'Live-uppdateringar',
      '7 rum',
      'Säker inloggning',
    ])
    expect(hook.result.current.isPaused).toBe(false)
    expect(hook.result.current.iconPath).toBe('/icons/pause.svg')
  })

  it('Givet 0 rum, när hooken startar, så finns ingen rad om antal rum', () => {
    const hook = renderHook(() => useMarquee(0))

    expect(hook.result.current.items).toHaveLength(4)
    expect(hook.result.current.items).not.toContain('0 rum')
  })

  it('Givet rullande text, när togglePause anropas, så är den pausad och ikonen är play', () => {
    const hook = renderHook(() => useMarquee(7))

    act(() => hook.result.current.togglePause())

    expect(hook.result.current.isPaused).toBe(true)
    expect(hook.result.current.iconPath).toBe('/icons/play.svg')
  })

  it('Givet pausad text, när togglePause anropas igen, så rullar den och ikonen är pause', () => {
    const hook = renderHook(() => useMarquee(7))
    act(() => hook.result.current.togglePause())

    act(() => hook.result.current.togglePause())

    expect(hook.result.current.isPaused).toBe(false)
    expect(hook.result.current.iconPath).toBe('/icons/pause.svg')
  })
})
