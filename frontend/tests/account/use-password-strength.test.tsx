// Tester för usePasswordStrength: styrkan uppdateras 500 ms efter sista tecknet
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { usePasswordStrength } from '../../src/hooks/account/usePasswordStrength'

describe('usePasswordStrength', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('Givet inget skrivet När hooken startar Så är styrkan empty med startexten och ingen ikon', () => {
    vi.useFakeTimers()

    const hook = renderHook(() => usePasswordStrength(''))

    expect(hook.result.current.strength).toBe('empty')
    expect(hook.result.current.strengthText).toBe('Styrkan visas när du skriver.')
    expect(hook.result.current.strengthIcon).toBe('')
  })

  it('Givet ett kort lösenord När 500 ms har gått Så är styrkan weak med varningsikon', () => {
    vi.useFakeTimers()
    const hook = renderHook(() => usePasswordStrength('kort'))

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(hook.result.current.strength).toBe('weak')
    expect(hook.result.current.strengthText).toBe('Styrka: Svagt – gör lösenordet längre.')
    expect(hook.result.current.strengthIcon).toBe('/icons/warning-small.svg')
  })

  it('Givet ett lösenord på 12 tecken När 500 ms har gått Så är styrkan okay utan ikon', () => {
    vi.useFakeTimers()
    const hook = renderHook(() => usePasswordStrength('a'.repeat(12)))

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(hook.result.current.strength).toBe('okay')
    expect(hook.result.current.strengthText).toBe('Styrka: Okej – några ord till gör det starkare.')
    expect(hook.result.current.strengthIcon).toBe('')
  })

  it('Givet ett lösenord på 16 tecken När 500 ms har gått Så är styrkan strong med bockikon', () => {
    vi.useFakeTimers()
    const hook = renderHook(() => usePasswordStrength('a'.repeat(16)))

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(hook.result.current.strength).toBe('strong')
    expect(hook.result.current.strengthText).toBe('Styrka: Starkt lösenord.')
    expect(hook.result.current.strengthIcon).toBe('/icons/check-small-success.svg')
  })

  it('Givet ett lösenord När bara 499 ms har gått Så har styrkan inte ändrats än', () => {
    vi.useFakeTimers()
    const hook = renderHook(() => usePasswordStrength('a'.repeat(16)))

    act(() => {
      vi.advanceTimersByTime(499)
    })

    expect(hook.result.current.strength).toBe('empty')
  })
})
