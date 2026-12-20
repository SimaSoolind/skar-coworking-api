// Tester för useBookingTabs: flikarna Kommande och Tidigare med tangentbord
import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { KeyboardEvent } from 'react'
import { useBookingTabs } from '../../src/hooks/my-bookings/useBookingTabs'

const makeKeyEvent = (key: string) => {
  let wasPrevented = false
  const event = {
    key,
    preventDefault: () => {
      wasPrevented = true
    },
    // Varför "as unknown as": en låtsas-tangent med bara key och preventDefault
  } as unknown as KeyboardEvent<HTMLDivElement>
  return { event, wasPrevented: () => wasPrevented }
}

const renderTabs = () => {
  return renderHook(() => useBookingTabs(2, 1, true))
}

describe('useBookingTabs', () => {
  it('Givet nystartad hook När flikarna visas Så är Kommande vald och har antal', () => {
    const hook = renderTabs()

    expect(hook.result.current.isUpcomingTab).toBe(true)
    expect(hook.result.current.tabs[0].label).toBe('Kommande (2)')
    expect(hook.result.current.tabs[0].tabIndex).toBe(0)
    expect(hook.result.current.tabs[1].label).toBe('Tidigare (1)')
    expect(hook.result.current.tabs[1].tabIndex).toBe(-1)
  })

  it('Givet listan laddas När flikarna visas Så saknar de antal', () => {
    const hook = renderHook(() => useBookingTabs(0, 0, false))

    expect(hook.result.current.tabs[0].label).toBe('Kommande')
    expect(hook.result.current.tabs[1].label).toBe('Tidigare')
  })

  it('Givet Kommande vald När piltangent höger trycks Så blir Tidigare vald', () => {
    const hook = renderTabs()
    const key = makeKeyEvent('ArrowRight')

    act(() => {
      hook.result.current.moveTabFocus(key.event)
    })

    expect(hook.result.current.isPastTab).toBe(true)
    expect(key.wasPrevented()).toBe(true)
  })

  it('Givet Tidigare vald När piltangent vänster trycks Så blir Kommande vald', () => {
    const hook = renderTabs()
    act(() => {
      hook.result.current.chooseTab('past')
    })

    act(() => {
      hook.result.current.moveTabFocus(makeKeyEvent('ArrowLeft').event)
    })

    expect(hook.result.current.isUpcomingTab).toBe(true)
  })

  it('Givet Kommande vald När End trycks Så blir Tidigare vald', () => {
    const hook = renderTabs()

    act(() => {
      hook.result.current.moveTabFocus(makeKeyEvent('End').event)
    })

    expect(hook.result.current.isPastTab).toBe(true)
  })

  it('Givet Tidigare vald När Home trycks Så blir Kommande vald', () => {
    const hook = renderTabs()
    act(() => {
      hook.result.current.chooseTab('past')
    })

    act(() => {
      hook.result.current.moveTabFocus(makeKeyEvent('Home').event)
    })

    expect(hook.result.current.isUpcomingTab).toBe(true)
  })

  it('Givet en annan tangent När den trycks Så ändras ingenting och standardbeteendet stoppas inte', () => {
    const hook = renderTabs()
    const key = makeKeyEvent('a')

    act(() => {
      hook.result.current.moveTabFocus(key.event)
    })

    expect(hook.result.current.isUpcomingTab).toBe(true)
    expect(key.wasPrevented()).toBe(false)
  })
})
