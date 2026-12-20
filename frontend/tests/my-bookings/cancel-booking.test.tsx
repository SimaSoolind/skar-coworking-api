// Tester för useCancelBooking: avboka med dialogen och backendens svar
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { AuthProvider } from '../../src/context/AuthProvider'
import { useAuth } from '../../src/hooks/shared/useAuth'
import { useCancelBooking } from '../../src/hooks/my-bookings/useCancelBooking'
import type { BookingCardItem } from '../../src/types/my-bookings'
import { findCalls, stubFetch } from '../helpers/helpers'

const holmenCard: BookingCardItem = {
  id: 10,
  roomId: 1,
  roomName: 'Holmen',
  timeText: 'mån 7 jan, 09:00–11:00',
  detailText: 'Konferensrum · upp till 8 personer',
  isOngoing: false,
  canChange: true,
  changePath: '/book?date=2030-01-07&start=9&end=11&room=1&change=10',
  changeLabel: 'Ändra tid för Holmen mån 7 jan, 09:00–11:00',
  cancelLabel: 'Avboka Holmen mån 7 jan, 09:00–11:00',
}

const wrapper = (props: { children: ReactNode }) => {
  return (
    <AuthProvider>
      <MemoryRouter>{props.children}</MemoryRouter>
    </AuthProvider>
  )
}

const stubMe = { 'GET /api/me': { status: 401, body: { error: 'Du måste logga in' } } }

describe('useCancelBooking', () => {
  const onCancelled = vi.fn()
  const onDone = vi.fn()

  beforeEach(() => {
    onCancelled.mockClear()
    onDone.mockClear()
    HTMLDialogElement.prototype.showModal = vi.fn()
    HTMLDialogElement.prototype.close = vi.fn()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const renderCancelHook = () => {
    return renderHook(
      () => {
        return { cancel: useCancelBooking(onCancelled, onDone), auth: useAuth() }
      },
      { wrapper },
    )
  }

  it('Givet svar 204 När användaren bekräftar avbokningen Så tas bokningen bort och texten om avbokningen visas', async () => {
    const fetchMock = stubFetch({ ...stubMe, 'DELETE /api/bookings/10': { status: 204 } })
    const hook = renderCancelHook()

    act(() => {
      hook.result.current.cancel.openDialog(holmenCard)
    })
    await act(async () => {
      await hook.result.current.cancel.confirmCancel()
    })

    expect(findCalls(fetchMock, 'DELETE', '/api/bookings/10')).toHaveLength(1)
    expect(onCancelled).toHaveBeenCalledWith(10)
    expect(onDone).toHaveBeenCalledWith(true)
    expect(hook.result.current.cancel.cancelledText).toBe('Holmen, mån 7 jan, 09:00–11:00.')
    expect(hook.result.current.cancel.errorText).toBe('')
  })

  it('Givet svar 403 När användaren bekräftar avbokningen Så visas backendens text och bokningen tas inte bort', async () => {
    stubFetch({
      ...stubMe,
      'DELETE /api/bookings/10': { status: 403, body: { error: 'Du får endast ta bort dina egna bokningar' } },
    })
    const hook = renderCancelHook()

    act(() => {
      hook.result.current.cancel.openDialog(holmenCard)
    })
    await act(async () => {
      await hook.result.current.cancel.confirmCancel()
    })

    expect(hook.result.current.cancel.errorText).toBe('Du får endast ta bort dina egna bokningar')
    expect(onCancelled).not.toHaveBeenCalled()
    expect(onDone).toHaveBeenCalledWith(false)
  })

  it('Givet svar 500 När användaren bekräftar avbokningen Så visas Något gick fel och aldrig backendens text', async () => {
    stubFetch({
      ...stubMe,
      'DELETE /api/bookings/10': { status: 500, body: { error: 'SELECT * FROM bookings misslyckades' } },
    })
    const hook = renderCancelHook()

    act(() => {
      hook.result.current.cancel.openDialog(holmenCard)
    })
    await act(async () => {
      await hook.result.current.cancel.confirmCancel()
    })

    expect(hook.result.current.cancel.errorText).toBe('Något gick fel')
    expect(onCancelled).not.toHaveBeenCalled()
  })

  it('Givet öppen dialog När användaren väljer Nej, behåll Så skickas inget DELETE och dialogen stängs', async () => {
    const closeMock = vi.fn()
    HTMLDialogElement.prototype.close = closeMock
    const fetchMock = stubFetch({ ...stubMe, 'DELETE /api/bookings/10': { status: 204 } })
    const dialog = document.createElement('dialog')
    dialog.id = 'cancel-dialog'
    document.body.appendChild(dialog)
    const hook = renderCancelHook()

    act(() => {
      hook.result.current.cancel.openDialog(holmenCard)
    })
    act(() => {
      hook.result.current.cancel.closeDialog()
    })

    await waitFor(() => {
      expect(closeMock).toHaveBeenCalledTimes(1)
    })
    expect(findCalls(fetchMock, 'DELETE', '/api/bookings/10')).toHaveLength(0)
    expect(onCancelled).not.toHaveBeenCalled()
    dialog.remove()
  })

  it('Givet svar 401 När användaren bekräftar avbokningen Så visas backendens text och användaren glöms', async () => {
    stubFetch({
      'GET /api/me': { status: 200, body: { id: 1, username: 'sima', role: 'User' } },
      'DELETE /api/bookings/10': { status: 401, body: { error: 'Du måste logga in' } },
    })
    const hook = renderCancelHook()
    await waitFor(() => {
      expect(hook.result.current.auth.isLoggedIn).toBe(true)
    })

    act(() => {
      hook.result.current.cancel.openDialog(holmenCard)
    })
    await act(async () => {
      await hook.result.current.cancel.confirmCancel()
    })

    expect(hook.result.current.auth.isLoggedIn).toBe(false)
    expect(hook.result.current.cancel.errorText).toBe('Du måste logga in')
    expect(onCancelled).not.toHaveBeenCalled()
  })
})
