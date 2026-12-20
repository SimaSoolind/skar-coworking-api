// Tester för getRooms i api/rooms.ts: hämtar rummen från GET /api/rooms (getRooms i room-controller.ts)
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getRooms } from '../../src/api/rooms'

const holmen = { id: 1, name: 'Holmen', capacity: 8, type: 'conference' }
const viken = { id: 3, name: 'Viken', capacity: 1, type: 'workspace' }

describe('getRooms', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 1: returnerar listan och anropar fetch med /api/rooms när backend svarar med rummen', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [holmen, viken],
    })
    vi.stubGlobal('fetch', fetchMock)

    const rooms = await getRooms()

    expect(rooms).toEqual([holmen, viken])
    expect(fetchMock).toHaveBeenCalledWith('/api/rooms')
  })

  it('kriterium 2: kastar Något gick fel när backend svarar 500', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ message: 'select * from rooms failed' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(getRooms()).rejects.toThrow('Något gick fel')
  })

  it('kriterium 3: kastar Något gick fel och aldrig det tekniska felet när nätverket inte svarar', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getRooms()).rejects.toThrow('Något gick fel')
    await expect(getRooms()).rejects.not.toThrow('Failed to fetch')
  })
})
