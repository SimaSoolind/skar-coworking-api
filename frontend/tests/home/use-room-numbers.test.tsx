// Tester för useRoomNumbers: siffrorna om rummen på startsidan
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useRoomNumbers } from '../../src/hooks/home/useRoomNumbers'
import type { Room } from '../../src/types/room'

const sevenRooms: Room[] = [
  { id: 1, name: 'Holmen', capacity: 8, type: 'conference' },
  { id: 2, name: 'Fjärden', capacity: 4, type: 'conference' },
  { id: 3, name: 'Viken', capacity: 1, type: 'workspace' },
  { id: 4, name: 'Bäcken', capacity: 1, type: 'workspace' },
  { id: 5, name: 'Lövet', capacity: 1, type: 'workspace' },
  { id: 6, name: 'Stenen', capacity: 1, type: 'workspace' },
  { id: 7, name: 'Ön', capacity: 12, type: 'conference' },
]

const eighthRoom: Room = { id: 8, name: 'Havet', capacity: 6, type: 'conference' }

const stubBackendWithRooms = (rooms: Room[]) => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => rooms,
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

describe('useRoomNumbers', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 1: backend har 7 rum (4 workspace, 3 conference) och siffrorna stämmer när hooken har hämtat', async () => {
    stubBackendWithRooms(sevenRooms)

    const hook = renderHook(() => useRoomNumbers())

    await waitFor(() => expect(hook.result.current.hasNumbers).toBe(true))
    expect(hook.result.current.roomCount).toBe(7)
    expect(hook.result.current.workspaceCount).toBe(4)
    expect(hook.result.current.conferenceCount).toBe(3)
  })

  it('kriterium 2: ett åttonde rum (conference) ger roomCount 8 och conferenceCount 4', async () => {
    stubBackendWithRooms([...sevenRooms, eighthRoom])

    const hook = renderHook(() => useRoomNumbers())

    await waitFor(() => expect(hook.result.current.hasNumbers).toBe(true))
    expect(hook.result.current.roomCount).toBe(8)
    expect(hook.result.current.conferenceCount).toBe(4)
  })

  it('kriterium 3: isLoading är true och hasNumbers är false när hooken just startat', async () => {
    stubBackendWithRooms(sevenRooms)

    const hook = renderHook(() => useRoomNumbers())

    expect(hook.result.current.isLoading).toBe(true)
    expect(hook.result.current.hasNumbers).toBe(false)
    await waitFor(() => expect(hook.result.current.isLoading).toBe(false))
  })

  it('kriterium 4: errorMessage är Något gick fel och hasNumbers är false när backend svarar 500', async () => {
    stubBackendWithError()

    const hook = renderHook(() => useRoomNumbers())

    await waitFor(() => expect(hook.result.current.isLoading).toBe(false))
    expect(hook.result.current.errorMessage).toBe('Något gick fel')
    expect(hook.result.current.hasNumbers).toBe(false)
  })

  it('Givet 7 rum (3 conference, 4 workspace), när hooken har hämtat, så stämmer typeCount, listorna och texterna', async () => {
    stubBackendWithRooms(sevenRooms)

    const hook = renderHook(() => useRoomNumbers())

    await waitFor(() => expect(hook.result.current.hasNumbers).toBe(true))
    expect(hook.result.current.typeCount).toBe(2)
    expect(hook.result.current.conferenceRooms).toHaveLength(3)
    expect(hook.result.current.workspaces).toHaveLength(4)
    expect(hook.result.current.conferenceCountText).toBe('3 rum')
    expect(hook.result.current.workspaceCountText).toBe('4 platser')
    expect(hook.result.current.conferenceSummary).toBe('3 rum · 4–12 personer')
    expect(hook.result.current.workspaceSummary).toBe('4 platser · 1 person')
  })

  it('Givet bara arbetsplatser, när hooken har hämtat, så är typeCount 1 och konferenssammanfattningen tom', async () => {
    stubBackendWithRooms([sevenRooms[2]])

    const hook = renderHook(() => useRoomNumbers())

    await waitFor(() => expect(hook.result.current.hasNumbers).toBe(true))
    expect(hook.result.current.typeCount).toBe(1)
    expect(hook.result.current.conferenceSummary).toBe('')
  })
})
