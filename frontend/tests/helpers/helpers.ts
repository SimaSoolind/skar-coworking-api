// Hjälpfunktioner som många tester använder: låtsas-fetch och anropen till den
import { vi } from 'vitest'

export type FakeResponse = {
  status: number
  body?: unknown
  isJsonBroken?: boolean
}

export type FakeResponses = Record<string, FakeResponse>

// Nyckeln är metod + mellanslag + adress, till exempel 'GET /api/me'
export const stubFetch = (responses: FakeResponses) => {
  const fetchMock = vi.fn(async (url: string, options?: RequestInit) => {
    const method = options?.method ?? 'GET'
    const fakeResponse = responses[method + ' ' + url]
    if (!fakeResponse) {
      throw new Error('Inget låtsas-svar för ' + method + ' ' + url)
    }
    return {
      ok: fakeResponse.status >= 200 && fakeResponse.status < 300,
      status: fakeResponse.status,
      json: async () => {
        if (fakeResponse.isJsonBroken) {
          throw new Error('trasig JSON')
        }
        return fakeResponse.body
      },
    }
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// Typen på låtsas-fetch som stubFetch ger tillbaka
export type FetchMock = ReturnType<typeof stubFetch>

// Alla anrop till en viss metod och adress
export const findCalls = (fetchMock: FetchMock, method: string, url: string) => {
  return fetchMock.mock.calls.filter((call) => {
    const callMethod = call[1]?.method ?? 'GET'
    return call[0] === url && callMethod === method
  })
}

// Texten som skickades till backend, som ett objekt. call[1] är inställningarna som fetch fick
export const readSentBody = (call: FetchMock['mock']['calls'][number]) => {
  return JSON.parse(String(call[1]?.body))
}
