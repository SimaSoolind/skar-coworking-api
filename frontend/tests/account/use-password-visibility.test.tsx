// Tester för usePasswordVisibility: Visa lösenord / Dölj lösenord
import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { usePasswordVisibility } from '../../src/hooks/account/usePasswordVisibility'

describe('usePasswordVisibility', () => {
  it('Givet start När hooken startar Så är lösenordet dolt och knappen säger Visa lösenord', () => {
    const hook = renderHook(() => usePasswordVisibility())

    expect(hook.result.current.isVisible).toBe(false)
    expect(hook.result.current.inputType).toBe('password')
    expect(hook.result.current.buttonText).toBe('Visa lösenord')
  })

  it('Givet dolt lösenord När togglePassword körs Så blir fältet text och knappen säger Dölj lösenord', () => {
    const hook = renderHook(() => usePasswordVisibility())

    act(() => {
      hook.result.current.togglePassword()
    })

    expect(hook.result.current.isVisible).toBe(true)
    expect(hook.result.current.inputType).toBe('text')
    expect(hook.result.current.buttonText).toBe('Dölj lösenord')
  })

  it('Givet synligt lösenord När togglePassword körs igen Så är det dolt igen', () => {
    const hook = renderHook(() => usePasswordVisibility())

    act(() => {
      hook.result.current.togglePassword()
    })
    act(() => {
      hook.result.current.togglePassword()
    })

    expect(hook.result.current.inputType).toBe('password')
    expect(hook.result.current.buttonText).toBe('Visa lösenord')
  })
})
