// Tester för adminsidan Hantera användare: spärr, tabell, aldrig lösenord, eget konto, ta bort och felmeddelanden (Epik 5, story 5.3 och 5.4)
// Kriterium 16–19, 21 och 22 är skrivna om för det nya utseendet (tabell, dialog i stället för window.confirm, utloggad går till /login).
// Inget kriterium är borttaget: alla gamla krav finns kvar i det nya gränssnittet.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { AdminUsersPage } from '../../src/pages/AdminUsersPage'
import type { PublicUser } from '../../src/types/public-user'
import { useDialogStub } from '../helpers/dialogStub'
import { findCalls, stubFetch } from '../helpers/helpers'
import type { FakeResponses } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const admin: PublicUser = { id: 2, username: 'admin', role: 'Admin' }
const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }
const anna: PublicUser = { id: 3, username: 'anna', role: 'User' }

const adminResponses: FakeResponses = {
  'GET /api/me': { status: 200, body: admin },
  'GET /api/users': { status: 200, body: [sima, anna, admin] },
}

const renderAdminUsersPage = () => {
  renderWithApp(
    <Routes>
      <Route path="/admin/users" element={<AdminUsersPage />} />
      <Route path="/login" element={<h1>Logga in-sidan</h1>} />
    </Routes>,
    '/admin/users',
  )
}

// Raderna i tabellen utan rubrikraden
const findUserRows = async () => {
  const table = await screen.findByRole('table', { name: 'Användare' })
  return within(table).getAllByRole('row').slice(1)
}

describe('AdminUsersPage', () => {
  const dialog = useDialogStub()

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium sidtitel: fliken visar "Admin – användare – Skär Coworking"', async () => {
    stubFetch(adminResponses)

    renderAdminUsersPage()

    await findUserRows()
    expect(document.title).toBe('Admin – användare – Skär Coworking')
  })

  it('kriterium 16: användare med rollen User ser Ingen behörighet och inget GET /api/users skickas', async () => {
    const fetchMock = stubFetch({ ...adminResponses, 'GET /api/me': { status: 200, body: sima } })
    renderAdminUsersPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Ingen behörighet' })).toBeInTheDocument()
    expect(findCalls(fetchMock, 'GET', '/api/users')).toHaveLength(0)
  })

  it('kriterium 17: admin ser Hantera användare med alla tre användarnamnen och rollerna Användare och Admin i tabellen', async () => {
    stubFetch(adminResponses)
    renderAdminUsersPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Hantera användare' })).toBeInTheDocument()
    const rows = await findUserRows()
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveTextContent('sima')
    expect(rows[0]).toHaveTextContent('Användare')
    expect(rows[1]).toHaveTextContent('anna')
    expect(rows[1]).toHaveTextContent('Användare')
    expect(rows[2]).toHaveTextContent('admin')
    expect(rows[2]).toHaveTextContent('Admin')
  })

  it('kriterium 18: SÄKERHET ingen text password eller password_hash visas, även om backend skickar med password_hash', async () => {
    stubFetch({
      ...adminResponses,
      'GET /api/users': {
        status: 200,
        body: [
          { ...sima, password_hash: '$2b$10$hemligt' },
          { ...anna, password_hash: '$2b$10$hemligt' },
          { ...admin, password_hash: '$2b$10$hemligt' },
        ],
      },
    })
    renderAdminUsersPage()
    await findUserRows()

    expect(screen.queryByText(/password/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/\$2b\$/)).not.toBeInTheDocument()
    expect(document.body.innerHTML).not.toContain('hemligt')
  })

  it('kriterium 19: Ta bort konto anna öppnar dialogen och Ta bort konto skickar DELETE /api/users/3, anna försvinner', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'DELETE /api/users/3': { status: 204 },
    })
    renderAdminUsersPage()
    await findUserRows()

    fireEvent.click(screen.getByRole('button', { name: 'Ta bort konto anna' }))

    expect(dialog.showModal).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('alertdialog', { hidden: true })).toHaveTextContent('Vill du ta bort kontot anna?')
    expect(screen.getByRole('alertdialog', { hidden: true })).toHaveTextContent('Alla bokningar tas också bort.')
    expect(findCalls(fetchMock, 'DELETE', '/api/users/3')).toHaveLength(0)
    fireEvent.click(
      within(screen.getByRole('alertdialog', { hidden: true })).getByRole('button', {
        name: 'Ta bort konto',
        hidden: true,
      }),
    )

    await waitFor(() => {
      expect(findCalls(fetchMock, 'DELETE', '/api/users/3')).toHaveLength(1)
    })
    await waitFor(() => {
      const table = screen.getByRole('table', { name: 'Användare' })
      expect(within(table).queryByText('anna')).not.toBeInTheDocument()
    })
  })

  it('kriterium 20: GET /api/users 404 med trasig JSON visar Något gick fel i role alert', async () => {
    stubFetch({
      ...adminResponses,
      'GET /api/users': { status: 404, isJsonBroken: true },
    })
    renderAdminUsersPage()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Något gick fel')
  })

  it('kriterium 21: SÄKERHET utloggad skickas till /login och inget GET /api/users skickas', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'GET /api/me': { status: 401, body: { error: 'Du måste logga in' } },
    })
    renderAdminUsersPage()

    expect(await screen.findByRole('heading', { name: 'Logga in-sidan' })).toBeInTheDocument()
    expect(findCalls(fetchMock, 'GET', '/api/users')).toHaveLength(0)
  })

  it('kriterium 22: SÄKERHET 403 på DELETE /api/users/3 visar Kontot är inte borttaget. och backendens text, anna finns kvar', async () => {
    stubFetch({
      ...adminResponses,
      'DELETE /api/users/3': { status: 403, body: { error: 'Bara admin har behörigheten' } },
    })
    renderAdminUsersPage()
    await findUserRows()

    fireEvent.click(screen.getByRole('button', { name: 'Ta bort konto anna' }))
    fireEvent.click(
      within(screen.getByRole('alertdialog', { hidden: true })).getByRole('button', {
        name: 'Ta bort konto',
        hidden: true,
      }),
    )

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Kontot är inte borttaget.')
    expect(alert).toHaveTextContent('Bara admin har behörigheten')
    const table = screen.getByRole('table', { name: 'Användare' })
    expect(within(table).getByText('anna')).toBeInTheDocument()
  })

  it('kriterium 27: SÄKERHET eget konto har aria-disabled och förklaringen, och klick öppnar ingen dialog och skickar inget DELETE', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'DELETE /api/users/2': { status: 204 },
    })
    renderAdminUsersPage()
    const rows = await findUserRows()

    const ownButton = within(rows[2]).getByRole('button', { name: 'Ta bort konto' })
    expect(ownButton).toHaveAttribute('aria-disabled', 'true')
    expect(ownButton).toHaveAccessibleDescription('Du kan inte ta bort ditt eget konto.')
    expect(within(rows[2]).getByText('(du)')).toBeInTheDocument()
    fireEvent.click(ownButton)

    expect(dialog.showModal).not.toHaveBeenCalled()
    expect(findCalls(fetchMock, 'DELETE', '/api/users/2')).toHaveLength(0)
  })

  it('kriterium 28: andra användares Ta bort konto är inte aria-disabled och bara eget konto har förklaringen', async () => {
    stubFetch(adminResponses)
    renderAdminUsersPage()
    const rows = await findUserRows()

    expect(within(rows[0]).getByRole('button', { name: 'Ta bort konto sima' })).not.toHaveAttribute('aria-disabled')
    expect(within(rows[1]).getByRole('button', { name: 'Ta bort konto anna' })).not.toHaveAttribute('aria-disabled')
    expect(screen.getAllByText('Du kan inte ta bort ditt eget konto.')).toHaveLength(1)
  })

  it('kriterium 29: Avbryt i dialogen skickar inget DELETE och anna finns kvar', async () => {
    const fetchMock = stubFetch({
      ...adminResponses,
      'DELETE /api/users/3': { status: 204 },
    })
    renderAdminUsersPage()
    await findUserRows()

    fireEvent.click(screen.getByRole('button', { name: 'Ta bort konto anna' }))
    fireEvent.click(screen.getByRole('button', { name: 'Avbryt', hidden: true }))

    expect(dialog.close).toHaveBeenCalled()
    expect(findCalls(fetchMock, 'DELETE', '/api/users/3')).toHaveLength(0)
    expect(await findUserRows()).toHaveLength(3)
  })
})
