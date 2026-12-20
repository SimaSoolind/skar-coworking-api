// Tester för adminsidan Hantera rum: spärr, lista, nytt rum, ändra, ta bort och felmeddelanden (Epik 5, story 5.2 och 5.4)
// Kriterium 6–15 och 23 är skrivna om för det nya utseendet: rubrikerna, Antal personer, dialog i stället för window.confirm,
// och utloggad går till /login. Inget kriterium är borttaget: alla gamla krav finns kvar i det nya gränssnittet.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { AdminRoomsPage } from '../../src/pages/AdminRoomsPage'
import type { PublicUser } from '../../src/types/public-user'
import type { Room } from '../../src/types/room'
import { useDialogStub } from '../helpers/dialogStub'
import { findCalls, readSentBody, stubFetch } from '../helpers/helpers'
import type { FakeResponses } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const admin: PublicUser = { id: 2, username: 'admin', role: 'Admin' }
const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }
const holmen: Room = { id: 1, name: 'Holmen', capacity: 8, type: 'conference' }
const viken: Room = { id: 3, name: 'Viken', capacity: 1, type: 'workspace' }

const adminResponses: FakeResponses = {
  'GET /api/me': { status: 200, body: admin },
  'GET /api/rooms': { status: 200, body: [holmen, viken] },
}

const renderAdminRoomsPage = () => {
  renderWithApp(
    <Routes>
      <Route path="/admin/rooms" element={<AdminRoomsPage />} />
      <Route path="/login" element={<h1>Logga in-sidan</h1>} />
    </Routes>,
    '/admin/rooms',
  )
}

const findRoomItems = async () => {
  const list = await screen.findByRole('list', { name: 'Rum' })
  return within(list).getAllByRole('listitem')
}

const openAddForm = async () => {
  await findRoomItems()
  fireEvent.click(screen.getByRole('button', { name: 'Lägg till rum' }))
  await screen.findByRole('heading', { level: 2, name: 'Lägg till rum' })
}

const fillRoomForm = (name: string, capacity: string, type: string) => {
  fireEvent.change(screen.getByLabelText('Namn'), { target: { value: name } })
  fireEvent.change(screen.getByLabelText('Antal personer'), { target: { value: capacity } })
  fireEvent.change(screen.getByLabelText('Typ'), { target: { value: type } })
}

describe('AdminRoomsPage', () => {
  const dialog = useDialogStub()

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium sidtitel: fliken visar "Admin – rum – Skär Coworking"', async () => {
    stubFetch(adminResponses)

    renderAdminRoomsPage()

    await findRoomItems()
    expect(document.title).toBe('Admin – rum – Skär Coworking')
  })

  it('kriterium 6: användare med rollen User ser Ingen behörighet och inga POST, PUT eller DELETE skickas', async () => {
    const fetchMock = stubFetch({ ...adminResponses, 'GET /api/me': { status: 200, body: sima } })
    renderAdminRoomsPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Ingen behörighet' })).toBeInTheDocument()
    expect(screen.getByText('Den här sidan är bara för administratörer.')).toBeInTheDocument()
    expect(findCalls(fetchMock, 'POST', '/api/rooms')).toHaveLength(0)
    expect(findCalls(fetchMock, 'PUT', '/api/rooms/1')).toHaveLength(0)
    expect(findCalls(fetchMock, 'DELETE', '/api/rooms/1')).toHaveLength(0)
  })

  it('kriterium 7: utloggad skickas till /login och inga POST, PUT eller DELETE skickas', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'GET /api/me': { status: 401, body: { error: 'Du måste logga in' } },
    })
    renderAdminRoomsPage()

    expect(await screen.findByRole('heading', { name: 'Logga in-sidan' })).toBeInTheDocument()
    expect(findCalls(fetchMock, 'POST', '/api/rooms')).toHaveLength(0)
    expect(findCalls(fetchMock, 'PUT', '/api/rooms/1')).toHaveLength(0)
    expect(findCalls(fetchMock, 'DELETE', '/api/rooms/1')).toHaveLength(0)
  })

  it('kriterium 8: admin ser rubriken Hantera rum och båda rummen som rubriker i listan Rum', async () => {
    stubFetch(adminResponses)
    renderAdminRoomsPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Hantera rum' })).toBeInTheDocument()
    const items = await findRoomItems()
    expect(items).toHaveLength(2)
    expect(within(items[0]).getByRole('heading', { level: 2, name: 'Holmen' })).toBeInTheDocument()
    expect(within(items[1]).getByRole('heading', { level: 2, name: 'Viken' })).toBeInTheDocument()
  })

  it('kriterium 9: nytt rum skickar POST med bara name, capacity och type, stänger formuläret och hämtar rummen igen', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'POST /api/rooms': { status: 201, body: { id: 4, name: 'Kobben', capacity: 6, type: 'conference' } },
    })
    renderAdminRoomsPage()
    await openAddForm()

    expect(screen.getByLabelText('Typ')).toHaveValue('conference')
    fillRoomForm('Kobben', '6', 'conference')
    fireEvent.click(screen.getByRole('button', { name: 'Spara rum' }))

    await waitFor(() => {
      expect(findCalls(fetchMock, 'GET', '/api/rooms').length).toBeGreaterThanOrEqual(2)
    })
    const postCalls = findCalls(fetchMock, 'POST', '/api/rooms')
    expect(postCalls).toHaveLength(1)
    expect(readSentBody(postCalls[0])).toEqual({ name: 'Kobben', capacity: 6, type: 'conference' })
    expect(await screen.findByRole('list', { name: 'Rum' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Lägg till rum' })).not.toBeInTheDocument()
  })

  it('kriterium 10: tomma fält skickas inte, Det finns 2 fel visas och backendens 400 visas vid fältet, inte i role alert', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'POST /api/rooms': { status: 400, body: { error: 'Kapacitet måste vara minst 1' } },
    })
    renderAdminRoomsPage()
    await openAddForm()

    fireEvent.click(screen.getByRole('button', { name: 'Spara rum' }))

    const summary = await screen.findByText('Det finns 2 fel')
    expect(summary).toBeInTheDocument()
    expect(screen.getByLabelText('Namn')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Antal personer')).toHaveAttribute('aria-invalid', 'true')
    expect(findCalls(fetchMock, 'POST', '/api/rooms')).toHaveLength(0)

    fillRoomForm('Kobben', '6', 'conference')
    fireEvent.click(screen.getByRole('button', { name: 'Spara rum' }))

    await waitFor(() => {
      expect(findCalls(fetchMock, 'POST', '/api/rooms')).toHaveLength(1)
    })
    expect((await screen.findAllByText('Kapacitet måste vara minst 1')).length).toBeGreaterThan(0)
    expect(screen.getByLabelText('Antal personer')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('kriterium 11: Ändra Holmen visar Ändra rum med ifyllda fält och Spara rum skickar PUT /api/rooms/1', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'PUT /api/rooms/1': { status: 200, body: holmen },
    })
    renderAdminRoomsPage()
    await findRoomItems()

    fireEvent.click(screen.getByRole('button', { name: 'Ändra Holmen' }))

    expect(await screen.findByRole('heading', { level: 2, name: 'Ändra rum' })).toBeInTheDocument()
    expect(screen.getByLabelText('Namn')).toHaveValue('Holmen')
    expect(screen.getByLabelText('Antal personer')).toHaveValue(8)
    expect(screen.getByLabelText('Typ')).toHaveValue('conference')
    fireEvent.click(screen.getByRole('button', { name: 'Spara rum' }))

    await waitFor(() => {
      expect(findCalls(fetchMock, 'PUT', '/api/rooms/1')).toHaveLength(1)
    })
  })

  it('kriterium 12: Avbryt i formuläret visar listan Rum igen utan att skicka något', async () => {
    const fetchMock = stubFetch(adminResponses)
    renderAdminRoomsPage()
    await findRoomItems()

    fireEvent.click(screen.getByRole('button', { name: 'Ändra Holmen' }))
    await screen.findByRole('heading', { level: 2, name: 'Ändra rum' })
    fireEvent.click(screen.getByRole('button', { name: 'Avbryt' }))

    expect(await screen.findByRole('list', { name: 'Rum' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: 'Ändra rum' })).not.toBeInTheDocument()
    expect(findCalls(fetchMock, 'PUT', '/api/rooms/1')).toHaveLength(0)
  })

  it('kriterium 13: Ta bort Holmen öppnar dialogen och Ta bort rum skickar DELETE /api/rooms/1, Holmen försvinner', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'DELETE /api/rooms/1': { status: 204 },
    })
    renderAdminRoomsPage()
    await findRoomItems()

    fireEvent.click(screen.getByRole('button', { name: 'Ta bort Holmen' }))

    expect(dialog.showModal).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('alertdialog', { hidden: true })).toHaveTextContent('Vill du ta bort Holmen?')
    expect(screen.getByRole('alertdialog', { hidden: true })).toHaveTextContent(
      'Alla bokningar i rummet tas också bort.',
    )
    expect(findCalls(fetchMock, 'DELETE', '/api/rooms/1')).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'Ta bort rum', hidden: true }))

    await waitFor(() => {
      expect(findCalls(fetchMock, 'DELETE', '/api/rooms/1')).toHaveLength(1)
    })
    await waitFor(() => {
      const list = screen.getByRole('list', { name: 'Rum' })
      expect(within(list).queryByText('Holmen')).not.toBeInTheDocument()
    })
  })

  it('kriterium 14: Avbryt i dialogen skickar inget DELETE och båda rummen finns kvar', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'DELETE /api/rooms/1': { status: 204 },
    })
    renderAdminRoomsPage()
    await findRoomItems()

    fireEvent.click(screen.getByRole('button', { name: 'Ta bort Holmen' }))
    fireEvent.click(screen.getByRole('button', { name: 'Avbryt', hidden: true }))

    expect(dialog.close).toHaveBeenCalled()
    expect(findCalls(fetchMock, 'DELETE', '/api/rooms/1')).toHaveLength(0)
    expect(within(screen.getByRole('list', { name: 'Rum' })).getAllByRole('listitem')).toHaveLength(2)
  })

  it('kriterium 15: SÄKERHET 403 på POST visar Rummet är inte sparat. och backendens text i role alert', async () => {
    stubFetch({
      ...adminResponses,
      'POST /api/rooms': { status: 403, body: { error: 'Bara admin har behörigheten' } },
    })
    renderAdminRoomsPage()
    await openAddForm()

    fillRoomForm('Kobben', '6', 'conference')
    fireEvent.click(screen.getByRole('button', { name: 'Spara rum' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Rummet är inte sparat.')
    expect(alert).toHaveTextContent('Bara admin har behörigheten')
  })

  it('kriterium 23: SÄKERHET 401 på POST /api/rooms glömmer användaren och sidan går till /login', async () => {
    stubFetch({
      ...adminResponses,
      'POST /api/rooms': { status: 401, body: { error: 'Du måste logga in' } },
    })
    renderAdminRoomsPage()
    await openAddForm()

    fillRoomForm('Kobben', '6', 'conference')
    fireEvent.click(screen.getByRole('button', { name: 'Spara rum' }))

    expect(await screen.findByRole('heading', { name: 'Logga in-sidan' })).toBeInTheDocument()
  })

  it('kriterium 24: 409 vid nytt rum visar backendens text vid fältet Namn och inget skickas två gånger', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'POST /api/rooms': { status: 409, body: { error: 'Det finns redan ett rum med det namnet.' } },
    })
    renderAdminRoomsPage()
    await openAddForm()

    fillRoomForm('Holmen', '6', 'conference')
    fireEvent.click(screen.getByRole('button', { name: 'Spara rum' }))

    expect((await screen.findAllByText('Det finns redan ett rum med det namnet.')).length).toBeGreaterThan(0)
    expect(screen.getByLabelText('Namn')).toHaveAttribute('aria-invalid', 'true')
    expect(findCalls(fetchMock, 'POST', '/api/rooms')).toHaveLength(1)
  })

  it('kriterium 25: SÄKERHET ändra rum skickar PUT med bara name, capacity och type, aldrig id eller user_id', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'PUT /api/rooms/1': { status: 200, body: holmen },
    })
    renderAdminRoomsPage()
    await findRoomItems()

    fireEvent.click(screen.getByRole('button', { name: 'Ändra Holmen' }))
    await screen.findByRole('heading', { level: 2, name: 'Ändra rum' })
    fireEvent.change(screen.getByLabelText('Namn'), { target: { value: '  Holmen 2  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Spara rum' }))

    await waitFor(() => {
      expect(findCalls(fetchMock, 'PUT', '/api/rooms/1')).toHaveLength(1)
    })
    const body = readSentBody(findCalls(fetchMock, 'PUT', '/api/rooms/1')[0])
    expect(body).toEqual({ name: 'Holmen 2', capacity: 8, type: 'conference' })
  })

  it('kriterium 26: 403 vid Ta bort rum visar Rummet är inte borttaget. och backendens text, rummet finns kvar', async () => {
    stubFetch({
      ...adminResponses,
      'DELETE /api/rooms/1': { status: 403, body: { error: 'Bara admin har behörigheten' } },
    })
    renderAdminRoomsPage()
    await findRoomItems()

    fireEvent.click(screen.getByRole('button', { name: 'Ta bort Holmen' }))
    fireEvent.click(screen.getByRole('button', { name: 'Ta bort rum', hidden: true }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Rummet är inte borttaget.')
    expect(alert).toHaveTextContent('Bara admin har behörigheten')
    expect(within(screen.getByRole('list', { name: 'Rum' })).getAllByRole('listitem')).toHaveLength(2)
  })
})
