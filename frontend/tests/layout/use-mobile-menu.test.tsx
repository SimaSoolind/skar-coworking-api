// Tester för useMobileMenu: menyn i mobilen öppnas och stängs
import { afterEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useMobileMenu } from '../../src/hooks/layout/useMobileMenu'

describe('useMobileMenu', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('Givet en ny meny, när hooken startar, så är menyn stängd och knappen säger Meny', () => {
    const hook = renderHook(() => useMobileMenu())

    expect(hook.result.current.isOpen).toBe(false)
    expect(hook.result.current.buttonText).toBe('Meny')
  })

  it('Givet en stängd meny, när toggleMenu anropas, så är menyn öppen och knappen säger Stäng', () => {
    const hook = renderHook(() => useMobileMenu())

    act(() => hook.result.current.toggleMenu())

    expect(hook.result.current.isOpen).toBe(true)
    expect(hook.result.current.buttonText).toBe('Stäng')
  })

  it('Givet en öppen meny, när toggleMenu anropas igen, så är menyn stängd', () => {
    const hook = renderHook(() => useMobileMenu())
    act(() => hook.result.current.toggleMenu())

    act(() => hook.result.current.toggleMenu())

    expect(hook.result.current.isOpen).toBe(false)
  })

  it('Givet en öppen meny, när closeMenu anropas, så är menyn stängd', () => {
    const hook = renderHook(() => useMobileMenu())
    act(() => hook.result.current.toggleMenu())

    act(() => hook.result.current.closeMenu())

    expect(hook.result.current.isOpen).toBe(false)
    expect(hook.result.current.buttonText).toBe('Meny')
  })

  it('Givet en öppen meny, när Escape trycks, så stängs menyn och fokus går till menu-button', () => {
    const menuButton = document.createElement('button')
    menuButton.id = 'menu-button'
    document.body.appendChild(menuButton)
    const hook = renderHook(() => useMobileMenu())
    act(() => hook.result.current.toggleMenu())

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })

    expect(hook.result.current.isOpen).toBe(false)
    expect(document.activeElement).toBe(menuButton)
  })

  it('Givet en stängd meny, när Escape trycks, så händer inget med fokus', () => {
    const menuButton = document.createElement('button')
    menuButton.id = 'menu-button'
    document.body.appendChild(menuButton)
    const hook = renderHook(() => useMobileMenu())

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })

    expect(hook.result.current.isOpen).toBe(false)
    expect(document.activeElement).not.toBe(menuButton)
  })
})
