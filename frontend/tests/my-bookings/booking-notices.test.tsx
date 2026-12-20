// Tester för useBookingNotices och api/socket: anslutning, händelser och att token aldrig skickas
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'

type SocketHandler = (event?: { id: number }) => void

const fakeSocket = vi.hoisted(() => {
  return {
    handlers: {} as Record<string, SocketHandler>,
    on: vi.fn(),
    disconnect: vi.fn(),
  }
})
const connectSocketMock = vi.hoisted(() => vi.fn())
const ioMock = vi.hoisted(() => vi.fn())

vi.mock('../../src/api/socket', () => ({ connectSocket: connectSocketMock }))
vi.mock('socket.io-client', () => ({ io: ioMock }))

import { useBookingNotices } from '../../src/hooks/my-bookings/useBookingNotices'

describe('useBookingNotices', () => {
  beforeEach(() => {
    fakeSocket.handlers = {}
    fakeSocket.disconnect.mockClear()
    connectSocketMock.mockClear()
    fakeSocket.on.mockImplementation((eventName: string, handler: SocketHandler) => {
      fakeSocket.handlers[eventName] = handler
    })
    connectSocketMock.mockReturnValue(fakeSocket)
  })

  it('Givet utloggad användare När hooken startar Så ansluter den inte', () => {
    renderHook(() => useBookingNotices(false))

    expect(connectSocketMock).not.toHaveBeenCalled()
  })

  it('Givet inloggad användare När hooken startar Så ansluter den en gång', () => {
    renderHook(() => useBookingNotices(true))

    expect(connectSocketMock).toHaveBeenCalledTimes(1)
  })

  it('Givet ansluten användare När hon loggar ut Så kopplas anslutningen ner', () => {
    const hook = renderHook((isLoggedIn: boolean) => useBookingNotices(isLoggedIn), {
      initialProps: true,
    })

    hook.rerender(false)

    expect(fakeSocket.disconnect).toHaveBeenCalledTimes(1)
  })

  it('Givet ansluten användare När sidan tas bort Så kopplas anslutningen ner', () => {
    const hook = renderHook(() => useBookingNotices(true))

    hook.unmount()

    expect(fakeSocket.disconnect).toHaveBeenCalledTimes(1)
  })

  it('Givet booking-deleted med id 10 När händelsen kommer Så sparas id:t och notisen visas för bokning 10', () => {
    const hook = renderHook(() => useBookingNotices(true))

    act(() => {
      fakeSocket.handlers['booking-deleted']({ id: 10 })
    })

    expect(hook.result.current.deletedIds).toEqual([10])
    expect(hook.result.current.removedBookingId).toBe(10)
  })

  it('Givet en notis När användaren stänger den Så är removedBookingId 0', () => {
    const hook = renderHook(() => useBookingNotices(true))
    act(() => {
      fakeSocket.handlers['booking-deleted']({ id: 10 })
    })

    act(() => {
      hook.result.current.closeNotice()
    })

    expect(hook.result.current.removedBookingId).toBe(0)
  })

  it('Givet booking-created När händelsen kommer Så ökar reloadCount och listan hämtas igen', () => {
    const hook = renderHook(() => useBookingNotices(true))

    act(() => {
      fakeSocket.handlers['booking-created']()
    })

    expect(hook.result.current.reloadCount).toBe(1)
  })

  it('Givet booking-updated När händelsen kommer Så ökar reloadCount och listan hämtas igen', () => {
    const hook = renderHook(() => useBookingNotices(true))

    act(() => {
      fakeSocket.handlers['booking-updated']()
    })

    expect(hook.result.current.reloadCount).toBe(1)
  })

  it('Givet connect_error När händelsen kommer Så visas ingenting och inget ändras', () => {
    const hook = renderHook(() => useBookingNotices(true))

    act(() => {
      fakeSocket.handlers['connect_error']()
    })

    expect(hook.result.current.deletedIds).toEqual([])
    expect(hook.result.current.removedBookingId).toBe(0)
    expect(hook.result.current.reloadCount).toBe(0)
  })
})

describe('connectSocket', () => {
  it('SÄKERHET Givet anslutningen När io anropas Så skickas ingen auth-token och cookien följer med', async () => {
    const realSocketModule = await vi.importActual<typeof import('../../src/api/socket')>('../../src/api/socket')

    realSocketModule.connectSocket()

    expect(ioMock).toHaveBeenCalledTimes(1)
    const options = ioMock.mock.calls[0][0]
    expect(options.withCredentials).toBe(true)
    expect(options).not.toHaveProperty('auth')
    expect(JSON.stringify(options)).not.toContain('token')
  })
})
