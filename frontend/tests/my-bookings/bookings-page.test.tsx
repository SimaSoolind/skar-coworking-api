// Tester för bokningssidan (Epik 4: lista, flikar, avboka, ändra tid, notis)
// Kriterium 12-19 skrevs om när sidan byggdes om med det nya utseendet. Det gamla formuläret på /bookings (Ny bokning,
// Ändra bokning, Spara ändring, Avbryt, Ta bort med window.confirm) finns inte längre. Nya bokningar görs
// i /book (testas i book-page.test.tsx) och Ändra tid är en länk dit. Därför är testerna för det gamla
// formuläret borttagna, och samma saker testas nu i det nya gränssnittet.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, screen, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { BookingsPage } from '../../src/pages/BookingsPage'
import type { Booking } from '../../src/types/booking'
import type { PublicUser } from '../../src/types/public-user'
import type { Room } from '../../src/types/room'
import { findCalls, stubFetch } from '../helpers/helpers'
import type { FakeResponses } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }
const holmen: Room = { id: 1, name: 'Holmen', capacity: 8, type: 'conference' }
const viken: Room = { id: 3, name: 'Viken', capacity: 1, type: 'workspace' }
const holmenBooking: Booking = {
  id: 10,
  user_id: 1,
  room_id: 1,
  start_time: new Date(2030, 0, 7, 9).toISOString(),
  end_time: new Date(2030, 0, 7, 11).toISOString(),
}
const vikenBooking: Booking = {
  id: 11,
  user_id: 1,
  room_id: 3,
  start_time: new Date(2030, 0, 8, 13).toISOString(),
  end_time: new Date(2030, 0, 8, 15).toISOString(),
}
const pastBooking: Booking = {
  id: 12,
  user_id: 1,
  room_id: 3,
  start_time: new Date(2020, 0, 8, 13).toISOString(),
  end_time: new Date(2020, 0, 8, 15).toISOString(),
}
const holmenTimeText = 'mån 7 jan, 09:00–11:00'

// Låtsas-socket: sparar lyssnarna så att testet kan skicka en händelse
const socketHandlers = vi.hoisted(() => {
  const handlers: Record<string, (event?: { id: number }) => void> = {}
  return handlers
})
vi.mock('../../src/api/socket', () => ({
  connectSocket: () => ({
    on: (eventName: string, handler: (event?: { id: number }) => void) => {
      socketHandlers[eventName] = handler
    },
    disconnect: vi.fn(),
  }),
}))
const showModalMock = vi.fn()
const closeMock = vi.fn()

const loggedInResponses: FakeResponses = {
  'GET /api/me': { status: 200, body: sima },
  'GET /api/rooms': { status: 200, body: [holmen, viken] },
  'GET /api/bookings': { status: 200, body: [holmenBooking, vikenBooking] },
}

const renderBookingsPage = () => {
  renderWithApp(
    <Routes>
      <Route path="/bookings" element={<BookingsPage />} />
    </Routes>,
    '/bookings',
  )
}

const findBookingItems = async () => {
  const list = await screen.findByRole('list', { name: 'Bokningar' })
  return within(list).getAllByRole('listitem')
}

describe('BookingsPage', () => {
  beforeEach(() => {
    showModalMock.mockClear()
    closeMock.mockClear()
    HTMLDialogElement.prototype.showModal = showModalMock
    HTMLDialogElement.prototype.close = closeMock
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium sidtitel: fliken visar "Mina bokningar – Skär Coworking"', async () => {
    stubFetch(loggedInResponses)

    renderBookingsPage()

    await findBookingItems()
    expect(document.title).toBe('Mina bokningar – Skär Coworking')
  })

  it('kriterium 9: utloggad ser texten och länken Logga in och inget GET /api/bookings skickas', async () => {
    const fetchMock = stubFetch({
      'GET /api/me': { status: 401, body: { error: 'Du måste logga in' } },
      'GET /api/rooms': { status: 200, body: [holmen, viken] },
      'GET /api/bookings': { status: 200, body: [] },
    })
    renderBookingsPage()

    expect(await screen.findByText('Du måste logga in för att se dina bokningar.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Logga in' })).toBeInTheDocument()
    expect(findCalls(fetchMock, 'GET', '/api/bookings')).toHaveLength(0)
  })

  it('kriterium 10: inloggad ser båda bokningarna med rummen Holmen och Viken', async () => {
    stubFetch(loggedInResponses)
    renderBookingsPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Mina bokningar' })).toBeInTheDocument()
    const items = await findBookingItems()
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Holmen')
    expect(items[1]).toHaveTextContent('Viken')
  })

  it('kriterium 11: tom lista visar Du har inga bokningar än.', async () => {
    stubFetch({ ...loggedInResponses, 'GET /api/bookings': { status: 200, body: [] } })
    renderBookingsPage()

    expect(await screen.findByText('Du har inga bokningar än.')).toBeInTheDocument()
  })

  it('kriterium 12: Avboka öppnar dialogen, Ja, avboka skickar DELETE /api/bookings/10 och Holmen-kortet försvinner', async () => {
    const fetchMock = stubFetch({
      ...loggedInResponses,
      'DELETE /api/bookings/10': { status: 204 },
    })
    renderBookingsPage()
    await findBookingItems()

    fireEvent.click(screen.getByRole('button', { name: 'Avboka Holmen ' + holmenTimeText }))
    expect(showModalMock).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('alertdialog', { hidden: true })).toHaveTextContent(
      'Vill du avboka Holmen ' + holmenTimeText + '?',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Ja, avboka', hidden: true }))

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('Bokningen är avbokad. Rummet är nu ledigt för andra.')
    expect(findCalls(fetchMock, 'DELETE', '/api/bookings/10')).toHaveLength(1)
    const list = screen.getByRole('list', { name: 'Bokningar' })
    expect(within(list).queryByText('Holmen')).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Kommande (1)' })).toBeInTheDocument()
  })

  it('kriterium 13: Nej, behåll stänger dialogen och skickar inget DELETE', async () => {
    const fetchMock = stubFetch({
      ...loggedInResponses,
      'DELETE /api/bookings/10': { status: 204 },
    })
    renderBookingsPage()
    await findBookingItems()

    fireEvent.click(screen.getByRole('button', { name: 'Avboka Holmen ' + holmenTimeText }))
    fireEvent.click(await screen.findByRole('button', { name: 'Nej, behåll', hidden: true }))

    expect(closeMock).toHaveBeenCalledTimes(1)
    expect(findCalls(fetchMock, 'DELETE', '/api/bookings/10')).toHaveLength(0)
    expect(within(screen.getByRole('list', { name: 'Bokningar' })).getAllByRole('listitem')).toHaveLength(2)
  })

  it('kriterium 14: 403 vid Avboka visar backendens text i role alert och kortet finns kvar', async () => {
    stubFetch({
      ...loggedInResponses,
      'DELETE /api/bookings/10': {
        status: 403,
        body: { error: 'Du får endast ta bort dina egna bokningar' },
      },
    })
    renderBookingsPage()
    await findBookingItems()

    fireEvent.click(screen.getByRole('button', { name: 'Avboka Holmen ' + holmenTimeText }))
    fireEvent.click(await screen.findByRole('button', { name: 'Ja, avboka', hidden: true }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Bokningen är inte avbokad.')
    expect(alert).toHaveTextContent('Du får endast ta bort dina egna bokningar')
    expect(within(screen.getByRole('list', { name: 'Bokningar' })).getAllByRole('listitem')).toHaveLength(2)
  })

  it('kriterium 15: 409 vid Avboka visar backendens text i role alert', async () => {
    stubFetch({
      ...loggedInResponses,
      'DELETE /api/bookings/10': { status: 409, body: { error: 'Bokningen kan inte avbokas nu' } },
    })
    renderBookingsPage()
    await findBookingItems()

    fireEvent.click(screen.getByRole('button', { name: 'Avboka Holmen ' + holmenTimeText }))
    fireEvent.click(await screen.findByRole('button', { name: 'Ja, avboka', hidden: true }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Bokningen kan inte avbokas nu')
  })

  it('kriterium 16: Ändra tid är en länk till /book med samma rum och tid och change=10', async () => {
    stubFetch(loggedInResponses)
    renderBookingsPage()
    await findBookingItems()

    const link = screen.getByRole('link', { name: 'Ändra tid för Holmen ' + holmenTimeText })
    expect(link).toHaveAttribute('href', '/book?date=2030-01-07&start=9&end=11&room=1&change=10')
  })

  it('kriterium 17: SÄKERHET Avboka skickar aldrig user_id, varken i body eller adress', async () => {
    const fetchMock = stubFetch({
      ...loggedInResponses,
      'DELETE /api/bookings/10': { status: 204 },
    })
    renderBookingsPage()
    await findBookingItems()

    fireEvent.click(screen.getByRole('button', { name: 'Avboka Holmen ' + holmenTimeText }))
    fireEvent.click(await screen.findByRole('button', { name: 'Ja, avboka', hidden: true }))
    await screen.findByRole('status')

    const deleteCalls = findCalls(fetchMock, 'DELETE', '/api/bookings/10')
    expect(deleteCalls).toHaveLength(1)
    expect(String(deleteCalls[0][1]?.body ?? '')).not.toContain('user_id')
    expect(String(deleteCalls[0][0])).not.toContain('user_id')
  })

  it('kriterium 18: fliken Tidigare visar en passerad bokning utan knapparna Avboka och Ändra tid', async () => {
    stubFetch({ ...loggedInResponses, 'GET /api/bookings': { status: 200, body: [holmenBooking, pastBooking] } })
    renderBookingsPage()
    await findBookingItems()

    fireEvent.click(screen.getByRole('tab', { name: 'Tidigare (1)' }))

    const items = await findBookingItems()
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Viken')
    expect(within(items[0]).queryByRole('button', { name: /Avboka/ })).not.toBeInTheDocument()
    expect(within(items[0]).queryByRole('link', { name: /Ändra tid/ })).not.toBeInTheDocument()
  })

  it('kriterium 19: socket booking-deleted tar bort kortet och visar notisen i aria-live-ytan', async () => {
    stubFetch(loggedInResponses)
    renderBookingsPage()
    await findBookingItems()

    act(() => {
      socketHandlers['booking-deleted']({ id: 10 })
    })

    const title = await screen.findByText('Din bokning i Holmen har tagits bort.')
    expect(title.closest('[aria-live="polite"]')).not.toBeNull()
    expect(screen.getByRole('tab', { name: 'Kommande (1)' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Stäng notisen' }))
    expect(screen.queryByText('Din bokning i Holmen har tagits bort.')).not.toBeInTheDocument()
  })

  it('kriterium 20: SÄKERHET 401 på GET /api/bookings glömmer användaren och visar Du måste logga in för att se dina bokningar.', async () => {
    stubFetch({
      ...loggedInResponses,
      'GET /api/bookings': { status: 401, body: { error: 'Du måste logga in' } },
    })
    renderBookingsPage()

    expect(await screen.findByText('Du måste logga in för att se dina bokningar.')).toBeInTheDocument()
  })
})
