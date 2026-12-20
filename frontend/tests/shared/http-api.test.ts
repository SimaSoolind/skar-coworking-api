// Tester för src/api/http.ts: ett anrop till backend och dess felsvar
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getErrorMessage, getErrorStatus, sendRequest } from '../../src/api/http'
import { stubFetch } from '../helpers/helpers'

const catchError = async (action: () => Promise<unknown>): Promise<unknown> => {
  try {
    await action()
  } catch (error) {
    return error
  }
  return undefined
}

describe('sendRequest', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 1: ok-svar returneras och fetch anropas med /api + path, method och body', async () => {
    const fetchMock = stubFetch({ 'POST /api/login': { status: 200, body: {} } })

    const response = await sendRequest('/login', 'POST', { username: 'sima' })

    expect(response.ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledWith('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'sima' }),
    })
  })

  it('kriterium 2: 409 kastar backendens text och getErrorStatus ger 409', async () => {
    stubFetch({
      'POST /api/register': { status: 409, body: { error: 'Användarnamnet är upptaget' } },
    })

    const error = await catchError(() => sendRequest('/register', 'POST', {}))

    expect(getErrorMessage(error)).toBe('Användarnamnet är upptaget')
    expect(getErrorStatus(error)).toBe(409)
  })

  it('kriterium 3: 500 med teknisk text ger Något gick fel', async () => {
    stubFetch({
      'GET /api/rooms': { status: 500, body: { error: 'select * from rooms failed' } },
    })

    const error = await catchError(() => sendRequest('/rooms', 'GET'))

    expect(getErrorMessage(error)).toBe('Något gick fel')
    expect(getErrorStatus(error)).toBe(500)
  })

  it('kriterium 4: nätverksfel ger Något gick fel och status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    const error = await catchError(() => sendRequest('/rooms', 'GET'))

    expect(getErrorMessage(error)).toBe('Något gick fel')
    expect(getErrorStatus(error)).toBe(0)
  })

  it('kriterium 5: 400 med trasig JSON ger Något gick fel', async () => {
    stubFetch({ 'POST /api/login': { status: 400, isJsonBroken: true } })

    const error = await catchError(() => sendRequest('/login', 'POST', {}))

    expect(getErrorMessage(error)).toBe('Något gick fel')
    expect(getErrorStatus(error)).toBe(400)
  })
})
