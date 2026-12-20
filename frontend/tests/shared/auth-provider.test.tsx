// Tester för AuthProvider och useAuth: vem som är inloggad, och att inget sparas i webbläsaren
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { AuthProvider } from '../../src/context/AuthProvider'
import { useAuth } from '../../src/hooks/shared/useAuth'
import type { PublicUser } from '../../src/types/public-user'
import { stubFetch } from '../helpers/helpers'

const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }
const admin: PublicUser = { id: 2, username: 'ada', role: 'Admin' }

const wrapper = (props: { children: ReactNode }) => {
  return <AuthProvider>{props.children}</AuthProvider>
}

describe('AuthProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('kriterium 11: vid start med /api/me 200 är isLoggedIn true och isAdmin följer role', async () => {
    stubFetch({ 'GET /api/me': { status: 200, body: admin } })

    const hook = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => expect(hook.result.current.isChecking).toBe(false))
    expect(hook.result.current.isLoggedIn).toBe(true)
    expect(hook.result.current.isAdmin).toBe(true)
    expect(hook.result.current.user).toEqual(admin)
  })

  it('kriterium 12: /api/me 401 ger isLoggedIn false', async () => {
    stubFetch({ 'GET /api/me': { status: 401, body: { error: 'Inte inloggad' } } })

    const hook = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => expect(hook.result.current.isChecking).toBe(false))
    expect(hook.result.current.isLoggedIn).toBe(false)
    expect(hook.result.current.isAdmin).toBe(false)
    expect(hook.result.current.user).toBeNull()
  })

  it('kriterium 13: SÄKERHET: efter inloggning finns ingen token eller användare i localStorage eller sessionStorage', async () => {
    stubFetch({ 'GET /api/me': { status: 401, body: { error: 'Inte inloggad' } } })

    const hook = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(hook.result.current.isChecking).toBe(false))
    act(() => {
      hook.result.current.saveUser(sima)
    })

    expect(hook.result.current.isLoggedIn).toBe(true)
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  })
})
