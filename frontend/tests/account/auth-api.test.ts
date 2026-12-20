// Tester för src/api/auth.ts: registrera, logga in, logga ut och hämta inloggad användare
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../../src/api/auth'
import type { PublicUser } from '../../src/types/public-user'
import { findCalls, readSentBody, stubFetch } from '../helpers/helpers'

const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }

describe('auth-api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 6: registerUser skickar POST /api/register med exakt username och password', async () => {
    const fetchMock = stubFetch({ 'POST /api/register': { status: 201, body: sima } })

    await registerUser('sima', 'hemligt123')

    const calls = findCalls(fetchMock, 'POST', '/api/register')
    expect(calls).toHaveLength(1)
    const sentBody = readSentBody(calls[0])
    expect(sentBody).toEqual({ username: 'sima', password: 'hemligt123' })
  })

  it('kriterium 7: loginUser returnerar id, username och role', async () => {
    stubFetch({ 'POST /api/login': { status: 200, body: sima } })

    const user = await loginUser('sima', 'hemligt123')

    expect(user).toEqual(sima)
  })

  it('kriterium 8: getCurrentUser ger null vid 401', async () => {
    stubFetch({ 'GET /api/me': { status: 401, body: { error: 'Inte inloggad' } } })

    const user = await getCurrentUser()

    expect(user).toBeNull()
  })

  it('kriterium 9: getCurrentUser ger null vid 404', async () => {
    stubFetch({ 'GET /api/me': { status: 404, body: { error: 'Användaren finns inte' } } })

    const user = await getCurrentUser()

    expect(user).toBeNull()
  })

  it('kriterium 10: logoutUser skickar POST /api/logout', async () => {
    const fetchMock = stubFetch({ 'POST /api/logout': { status: 204 } })

    await logoutUser()

    expect(findCalls(fetchMock, 'POST', '/api/logout')).toHaveLength(1)
  })
})
