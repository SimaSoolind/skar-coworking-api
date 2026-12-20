// Tester för useRooms (hämtar rummen) och getRoomTypeText (rumstypen som text)
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useRooms } from '../../src/hooks/shared/useRooms'
import { getRoomTypeText } from '../../src/texts/roomTexts'

const holmen = { id: 1, name: 'Holmen', capacity: 8, type: 'conference' }
const viken = { id: 3, name: 'Viken', capacity: 1, type: 'workspace' }

const stubBackendWithRooms = () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => [holmen, viken],
  })
  vi.stubGlobal('fetch', fetchMock)
}

const stubBackendWithError = () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: false,
    status: 500,
    json: async () => ({ message: 'internt fel' }),
  })
  vi.stubGlobal('fetch', fetchMock)
}

describe('useRooms', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 4: isLoading är true när sidan just öppnats och hooken startar', async () => {
    stubBackendWithRooms()

    const hook = renderHook(() => useRooms())

    expect(hook.result.current.isLoading).toBe(true)
    expect(hook.result.current.rooms).toEqual([])
    expect(hook.result.current.errorMessage).toBe('')
    await waitFor(() => expect(hook.result.current.isLoading).toBe(false))
  })

  it('kriterium 5: rummen finns och isLoading är false när hooken har hämtat', async () => {
    stubBackendWithRooms()

    const hook = renderHook(() => useRooms())

    await waitFor(() => expect(hook.result.current.isLoading).toBe(false))
    expect(hook.result.current.rooms).toEqual([holmen, viken])
    expect(hook.result.current.errorMessage).toBe('')
  })

  it('kriterium 6: errorMessage är Något gick fel och rooms är tom när backend svarar fel', async () => {
    stubBackendWithError()

    const hook = renderHook(() => useRooms())

    await waitFor(() => expect(hook.result.current.isLoading).toBe(false))
    expect(hook.result.current.errorMessage).toBe('Något gick fel')
    expect(hook.result.current.rooms).toEqual([])
  })
})

describe('getRoomTypeText', () => {
  it('kriterium 7: ger Konferensrum för conference och Arbetsplats för workspace', () => {
    expect(getRoomTypeText('conference')).toBe('Konferensrum')
    expect(getRoomTypeText('workspace')).toBe('Arbetsplats')
  })
})
