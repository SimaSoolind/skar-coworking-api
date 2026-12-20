// Tester för adminsidan Översikt: alla bokningar, sök, filter, Ta bort med dialog och felmeddelanden (Epik 5, story 5.1)
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { AdminOverviewPage } from '../../src/pages/AdminOverviewPage'
import type { AdminBooking } from '../../src/types/admin'
import type { PublicUser } from '../../src/types/public-user'
import type { Room } from '../../src/types/room'
import { useDialogStub } from '../helpers/dialogStub'
import { findCalls, stubFetch } from '../helpers/helpers'
import type { FakeResponses } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const admin: PublicUser = { id: 2, username: 'admin', role: 'Admin' }
const holmen: Room = { id: 1, name: 'Holmen', capacity: 8, type: 'conference' }
const viken: Room = { id: 3, name: 'Viken', capacity: 1, type: 'workspace' }

const makeTodayBooking = (id: number, roomId: number, username: string, hour: number): AdminBooking => {
  const start = new Date()
  start.setHours(hour, 0, 0, 0)
  const end = new Date(start)
  end.setHours(hour + 1)
  return {
    id,
    user_id: id + 100,
    room_id: roomId,
    username,
    start_time: start.toISOString(),
    end_time: end.toISOString(),
  }
}

const kimBooking = makeTodayBooking(10, 1, 'kim.w', 9)
const annaBooking = makeTodayBooking(11, 3, 'anna', 13)

const adminResponses: FakeResponses = {
  'GET /api/me': { status: 200, body: admin },
  'GET /api/rooms': { status: 200, body: [holmen, viken] },
  'GET /api/bookings': { status: 200, body: [annaBooking, kimBooking] },
}

const renderOverviewPage = () => {
  renderWithApp(
    <Routes>
      <Route path="/admin" element={<AdminOverviewPage />} />
      <Route path="/login" element={<h1>Logga in-sidan</h1>} />
    </Routes>,
    '/admin',
  )
}

// Raderna i tabellen Alla bokningar utan rubrikraden
const findBookingRows = async () => {
  const table = await screen.findByRole('table', { name: 'Alla bokningar' })
  await waitFor(() => {
    expect(table).toHaveAttribute('aria-busy', 'false')
  })
  return within(table).getAllByRole('row').slice(1)
}

describe('AdminOverviewPage', () => {
  const dialog = useDialogStub()

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('Givet Admin När /admin visas Så visar fliken "Admin – översikt – Skär Coworking"', async () => {
    stubFetch(adminResponses)

    renderOverviewPage()

    await findBookingRows()
    expect(document.title).toBe('Admin – översikt – Skär Coworking')
  })

  it('Givet två bokningar i dag När Admin öppnar /admin Så syns Översikt, båda användarnamnen, rummen och antalet, tidigast först', async () => {
    stubFetch(adminResponses)
    renderOverviewPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Översikt' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Dagens beläggning' })).toBeInTheDocument()
    const rows = await findBookingRows()
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent('kim.w')
    expect(rows[0]).toHaveTextContent('Holmen')
    expect(rows[1]).toHaveTextContent('anna')
    expect(rows[1]).toHaveTextContent('Viken')
    expect(screen.getByText('2 bokningar · tidigast först')).toBeInTheDocument()
  })

  it('Givet två bokningar När Admin söker på kim Så visas bara kim.w', async () => {
    stubFetch(adminResponses)
    renderOverviewPage()
    await findBookingRows()

    fireEvent.change(screen.getByLabelText('Sök på användarnamn'), { target: { value: 'KIM' } })

    const rows = await findBookingRows()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveTextContent('kim.w')
    expect(screen.getByText('1 bokning · tidigast först')).toBeInTheDocument()
  })

  it('Givet två bokningar När Admin väljer rummet Viken Så visas bara anna', async () => {
    stubFetch(adminResponses)
    renderOverviewPage()
    await findBookingRows()

    fireEvent.change(screen.getByLabelText('Rum'), { target: { value: '3' } })

    const rows = await findBookingRows()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveTextContent('anna')
  })

  it('Givet inga bokningar När Admin öppnar /admin Så visas Inga bokningar i dag.', async () => {
    stubFetch({ ...adminResponses, 'GET /api/bookings': { status: 200, body: [] } })
    renderOverviewPage()

    expect(await screen.findByText('Inga bokningar i dag.')).toBeInTheDocument()
  })

  it('Givet bokningar När sökningen inte matchar någon Så visas Inga bokningar passar sökningen.', async () => {
    stubFetch(adminResponses)
    renderOverviewPage()
    await findBookingRows()

    fireEvent.change(screen.getByLabelText('Sök på användarnamn'), { target: { value: 'finnsinte' } })

    expect(await screen.findByText('Inga bokningar passar sökningen.')).toBeInTheDocument()
  })

  it('Givet bokningen kim.w När Admin klickar Ta bort och bekräftar i dialogen Så skickas DELETE /api/bookings/10 och raden försvinner', async () => {
    const fetchMock = stubFetch({ ...adminResponses, 'DELETE /api/bookings/10': { status: 204 } })
    renderOverviewPage()
    await findBookingRows()

    fireEvent.click(screen.getByRole('button', { name: /^Ta bort bokning: Holmen, kim\.w/ }))

    expect(dialog.showModal).toHaveBeenCalledTimes(1)
    const confirmDialog = screen.getByRole('alertdialog', { hidden: true })
    expect(within(confirmDialog).getByRole('heading', { name: 'Ta bort bokningen?', hidden: true })).toBeInTheDocument()
    expect(confirmDialog).toHaveTextContent('Rum: Holmen · Användare: kim.w')
    expect(findCalls(fetchMock, 'DELETE', '/api/bookings/10')).toHaveLength(0)
    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'Ta bort bokning', hidden: true }))

    await waitFor(() => {
      expect(findCalls(fetchMock, 'DELETE', '/api/bookings/10')).toHaveLength(1)
    })
    const rows = await findBookingRows()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveTextContent('anna')
  })

  it('Givet dialogen Ta bort bokningen? När Admin klickar Avbryt Så skickas inget DELETE och båda bokningarna finns kvar', async () => {
    const fetchMock = stubFetch({ ...adminResponses, 'DELETE /api/bookings/10': { status: 204 } })
    renderOverviewPage()
    await findBookingRows()

    fireEvent.click(screen.getByRole('button', { name: /^Ta bort bokning: Holmen, kim\.w/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Avbryt', hidden: true }))

    expect(dialog.close).toHaveBeenCalled()
    expect(findCalls(fetchMock, 'DELETE', '/api/bookings/10')).toHaveLength(0)
    expect(await findBookingRows()).toHaveLength(2)
  })

  it('Givet 403 vid Ta bort När Admin bekräftar Så visas Bokningen är inte borttagen. och backendens text, raden finns kvar', async () => {
    stubFetch({
      ...adminResponses,
      'DELETE /api/bookings/10': { status: 403, body: { error: 'Bara admin har behörigheten' } },
    })
    renderOverviewPage()
    await findBookingRows()

    fireEvent.click(screen.getByRole('button', { name: /^Ta bort bokning: Holmen, kim\.w/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Ta bort bokning', hidden: true }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Bokningen är inte borttagen.')
    expect(alert).toHaveTextContent('Bara admin har behörigheten')
    expect(await findBookingRows()).toHaveLength(2)
  })

  it('Givet 500 vid Ta bort När Admin bekräftar Så visas Något gick fel och aldrig serverns egen text', async () => {
    stubFetch({
      ...adminResponses,
      'DELETE /api/bookings/10': { status: 500, body: { error: 'select * from bookings failed' } },
    })
    renderOverviewPage()
    await findBookingRows()

    fireEvent.click(screen.getByRole('button', { name: /^Ta bort bokning: Holmen, kim\.w/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Ta bort bokning', hidden: true }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Något gick fel')
    expect(alert).not.toHaveTextContent('select')
  })

  it('Givet 401 vid Ta bort När Admin bekräftar Så glöms användaren och sidan går till /login', async () => {
    stubFetch({
      ...adminResponses,
      'DELETE /api/bookings/10': { status: 401, body: { error: 'Du måste logga in' } },
    })
    renderOverviewPage()
    await findBookingRows()

    fireEvent.click(screen.getByRole('button', { name: /^Ta bort bokning: Holmen, kim\.w/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Ta bort bokning', hidden: true }))

    expect(await screen.findByRole('heading', { name: 'Logga in-sidan' })).toBeInTheDocument()
  })

  it('Givet 403 vid hämtning av bokningarna När Admin öppnar /admin Så visas Översikten kunde inte hämtas., backendens text och Försök igen', async () => {
    stubFetch({
      ...adminResponses,
      'GET /api/bookings': { status: 403, body: { error: 'Bara admin har behörigheten' } },
    })
    renderOverviewPage()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Översikten kunde inte hämtas.')
    expect(alert).toHaveTextContent('Bara admin har behörigheten')
    expect(screen.getByRole('button', { name: 'Försök igen' })).toBeInTheDocument()
  })

  it('Givet 500 vid hämtning När Admin klickar Försök igen Så hämtas bokningarna igen och listan visas', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'GET /api/bookings': { status: 500, body: { error: 'internt fel' } },
    })
    renderOverviewPage()
    await screen.findByRole('alert')

    fireEvent.click(screen.getByRole('button', { name: 'Försök igen' }))

    await waitFor(() => {
      expect(findCalls(fetchMock, 'GET', '/api/bookings').length).toBeGreaterThanOrEqual(2)
    })
  })
})
