// Tester för loginUser i src/api/auth.ts: token får aldrig följa med in i appen
import { afterEach, describe, expect, it, vi } from 'vitest'
import { loginUser } from '../../src/api/auth'
import { stubFetch } from '../helpers/helpers'

describe('loginUser', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('Givet svar med token När loginUser körs Så ger den bara id, username och role', async () => {
    stubFetch({
      'POST /api/login': {
        status: 200,
        body: { id: 1, username: 'sima', role: 'User', token: 'hemlig-token' },
      },
    })

    const user = await loginUser('sima', 'hemligt123')

    expect(user).toEqual({ id: 1, username: 'sima', role: 'User' })
    expect(Object.keys(user)).toEqual(['id', 'username', 'role'])
    expect(JSON.stringify(user)).not.toContain('hemlig-token')
  })

  it('Givet 401 från backend När loginUser körs Så kastas backendens text med status 401', async () => {
    stubFetch({ 'POST /api/login': { status: 401, body: { error: 'Fel användarnamn eller lösenord' } } })

    await expect(loginUser('sima', 'fel')).rejects.toMatchObject({
      status: 401,
      message: 'Fel användarnamn eller lösenord',
    })
  })

  it('Givet 429 från backend När loginUser körs Så kastas backendens text med status 429', async () => {
    stubFetch({ 'POST /api/login': { status: 429, body: { error: 'För många försök' } } })

    await expect(loginUser('sima', 'fel')).rejects.toMatchObject({
      status: 429,
      message: 'För många försök',
    })
  })
})
