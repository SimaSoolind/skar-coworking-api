// Tester för useLogout: användaren glöms bara om backend svarar ja
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { AuthProvider } from '../../src/context/AuthProvider'
import { useAuth } from '../../src/hooks/shared/useAuth'
import { useLogout } from '../../src/hooks/layout/useLogout'
import type { PublicUser } from '../../src/types/public-user'
import { findCalls, stubFetch } from '../helpers/helpers'

const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }

const wrapper = (props: { children: ReactNode }) => {
  return (
    <AuthProvider>
      <MemoryRouter>{props.children}</MemoryRouter>
    </AuthProvider>
  )
}

const renderLogoutHook = () => {
  return renderHook(
    () => {
      return { auth: useAuth(), logout: useLogout() }
    },
    { wrapper },
  )
}

describe('useLogout', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('Givet inloggad användare När POST /logout lyckas Så glöms användaren och inget fel visas', async () => {
    const fetchMock = stubFetch({
      'GET /api/me': { status: 200, body: sima },
      'POST /api/logout': { status: 200, body: {} },
    })
    const hook = renderLogoutHook()
    await waitFor(() => expect(hook.result.current.auth.isLoggedIn).toBe(true))

    await act(async () => {
      await hook.result.current.logout.logOut()
    })

    expect(findCalls(fetchMock, 'POST', '/api/logout')).toHaveLength(1)
    expect(hook.result.current.auth.isLoggedIn).toBe(false)
    expect(hook.result.current.logout.errorMessage).toBe('')
  })

  it('Givet inloggad användare När POST /logout ger 500 Så glöms inte användaren och Något gick fel visas', async () => {
    stubFetch({
      'GET /api/me': { status: 200, body: sima },
      'POST /api/logout': { status: 500, body: { error: 'internt fel' } },
    })
    const hook = renderLogoutHook()
    await waitFor(() => expect(hook.result.current.auth.isLoggedIn).toBe(true))

    await act(async () => {
      await hook.result.current.logout.logOut()
    })

    expect(hook.result.current.auth.isLoggedIn).toBe(true)
    expect(hook.result.current.logout.errorMessage).toBe('Något gick fel')
  })

  it('Givet nätverksfel När man loggar ut Så glöms inte användaren', async () => {
    const fetchMock = stubFetch({ 'GET /api/me': { status: 200, body: sima } })
    const hook = renderLogoutHook()
    await waitFor(() => expect(hook.result.current.auth.isLoggedIn).toBe(true))
    fetchMock.mockRejectedValue(new Error('nätverket är nere'))

    await act(async () => {
      await hook.result.current.logout.logOut()
    })

    expect(hook.result.current.auth.isLoggedIn).toBe(true)
    expect(hook.result.current.logout.errorMessage).toBe('Något gick fel')
  })
})
