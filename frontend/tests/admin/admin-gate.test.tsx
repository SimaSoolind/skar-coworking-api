// Tester för spärren AdminGate (Epik 5, story 5.4): inget admin-innehåll och inga admin-anrop utan Admin
import { afterEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { AdminGate } from '../../src/components/admin/AdminGate'
import { AdminOverviewPage } from '../../src/pages/AdminOverviewPage'
import { AdminRoomsPage } from '../../src/pages/AdminRoomsPage'
import { AdminUsersPage } from '../../src/pages/AdminUsersPage'
import type { PublicUser } from '../../src/types/public-user'
import { findCalls, stubFetch } from '../helpers/helpers'
import type { FakeResponses } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const admin: PublicUser = { id: 2, username: 'admin', role: 'Admin' }
const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }

const adminResponses: FakeResponses = {
  'GET /api/me': { status: 200, body: admin },
  'GET /api/rooms': { status: 200, body: [] },
  'GET /api/users': { status: 200, body: [] },
  'GET /api/bookings': { status: 200, body: [] },
}

const renderGate = () => {
  renderWithApp(
    <Routes>
      <Route
        path="/admin"
        element={
          <AdminGate>
            <p>Hemligt admininnehåll</p>
          </AdminGate>
        }
      />
      <Route path="/login" element={<h1>Logga in-sidan</h1>} />
    </Routes>,
    '/admin',
  )
}

describe('AdminGate', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('Givet att GET /api/me inte har svarat När sidan ritas Så syns varken admin-innehåll, 403-kortet eller inloggningssidan', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    )
    renderGate()

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(screen.queryByText('Hemligt admininnehåll')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Ingen behörighet' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Logga in-sidan' })).not.toBeInTheDocument()
  })

  it('Givet att GET /api/me inte har svarat När admin-sidorna ritas Så görs inga anrop till rum, användare eller bokningar', async () => {
    const fetchMock = vi.fn(() => new Promise(() => {}))
    vi.stubGlobal('fetch', fetchMock)
    renderWithApp(
      <Routes>
        <Route path="/admin" element={<AdminOverviewPage />} />
        <Route path="/admin/rooms" element={<AdminRoomsPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
      </Routes>,
      '/admin',
    )

    await new Promise((resolve) => setTimeout(resolve, 20))
    // Varför "as unknown[]": låtsas-fetch har inga parametrar, så TypeScript vet inte att call[0] är adressen
    const urls = fetchMock.mock.calls.map((call) => String((call as unknown[])[0]))
    expect(urls).toEqual(['/api/me'])
  })

  it('Givet inloggad User När sidan ritas Så syns 403-kortet med länken Till startsidan och inget admin-innehåll', async () => {
    const fetchMock = stubFetch({ ...adminResponses, 'GET /api/me': { status: 200, body: sima } })
    renderGate()

    expect(await screen.findByRole('heading', { level: 1, name: 'Ingen behörighet' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Till startsidan' })).toHaveAttribute('href', '/')
    expect(screen.queryByText('Hemligt admininnehåll')).not.toBeInTheDocument()
    expect(findCalls(fetchMock, 'GET', '/api/users')).toHaveLength(0)
    expect(findCalls(fetchMock, 'GET', '/api/bookings')).toHaveLength(0)
  })

  it('Givet utloggad När sidan ritas Så skickas användaren till /login och inget admin-innehåll syns', async () => {
    stubFetch({ ...adminResponses, 'GET /api/me': { status: 401, body: { error: 'Du måste logga in' } } })
    renderGate()

    expect(await screen.findByRole('heading', { name: 'Logga in-sidan' })).toBeInTheDocument()
    expect(screen.queryByText('Hemligt admininnehåll')).not.toBeInTheDocument()
  })

  it('Givet inloggad Admin När sidan ritas Så syns admin-innehållet', async () => {
    stubFetch(adminResponses)
    renderGate()

    await waitFor(() => {
      expect(screen.getByText('Hemligt admininnehåll')).toBeInTheDocument()
    })
  })

  it('Givet inloggad User När översiktssidan ritas Så anropas varken GET /api/users eller GET /api/bookings', async () => {
    const fetchMock = stubFetch({ ...adminResponses, 'GET /api/me': { status: 200, body: sima } })
    renderWithApp(
      <Routes>
        <Route path="/admin" element={<AdminOverviewPage />} />
      </Routes>,
      '/admin',
    )

    expect(await screen.findByRole('heading', { name: 'Ingen behörighet' })).toBeInTheDocument()
    expect(findCalls(fetchMock, 'GET', '/api/bookings')).toHaveLength(0)
    expect(findCalls(fetchMock, 'GET', '/api/users')).toHaveLength(0)
  })
})
