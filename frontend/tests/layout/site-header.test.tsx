// Tester för sidhuvudet: menyn för utloggad, User och Admin, samt Logga ut
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { SiteHeader } from '../../src/components/layout/SiteHeader'
import type { PublicUser } from '../../src/types/public-user'
import { findCalls, stubFetch } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }
const admin: PublicUser = { id: 2, username: 'ada', role: 'Admin' }

describe('SiteHeader', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 20: utloggad ser Rummen, Så funkar det, I siffror, Om projektet, Logga in och Boka ett rum men inte Mina bokningar', async () => {
    stubFetch({ 'GET /api/me': { status: 401, body: { error: 'Inte inloggad' } } })

    renderWithApp(<SiteHeader />, '/')

    expect(await screen.findByRole('link', { name: 'Logga in' })).toBeInTheDocument()
    for (const linkName of ['Rummen', 'Så funkar det', 'I siffror', 'Om projektet', 'Boka ett rum']) {
      expect(screen.getByRole('link', { name: linkName })).toBeInTheDocument()
    }
    expect(screen.queryByRole('link', { name: 'Mina bokningar' })).not.toBeInTheDocument()
  })

  it('kriterium 21: User ser Mina bokningar och Logga ut men inte Admin: rum', async () => {
    stubFetch({ 'GET /api/me': { status: 200, body: sima } })

    renderWithApp(<SiteHeader />, '/')

    expect(await screen.findByRole('link', { name: 'Mina bokningar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Logga ut' })).toBeInTheDocument()
    expect(screen.getByText('sima')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Admin: rum' })).not.toBeInTheDocument()
  })

  it('kriterium 22: Admin ser Admin: rum och Admin: användare', async () => {
    stubFetch({ 'GET /api/me': { status: 200, body: admin } })

    renderWithApp(<SiteHeader />, '/')

    expect(await screen.findByRole('link', { name: 'Admin: rum' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Admin: användare' })).toBeInTheDocument()
  })

  it('kriterium 23: Logga ut skickar POST /api/logout och sedan syns Logga in', async () => {
    const fetchMock = stubFetch({
      'GET /api/me': { status: 200, body: sima },
      'POST /api/logout': { status: 204 },
    })
    renderWithApp(<SiteHeader />, '/')

    fireEvent.click(await screen.findByRole('button', { name: 'Logga ut' }))

    expect(await screen.findByRole('link', { name: 'Logga in' })).toBeInTheDocument()
    expect(findCalls(fetchMock, 'POST', '/api/logout')).toHaveLength(1)
  })

  it('kriterium 24: Logga ut när backend svarar 500 behåller användaren och visar Något gick fel', async () => {
    stubFetch({
      'GET /api/me': { status: 200, body: sima },
      'POST /api/logout': { status: 500, body: { error: 'internt fel' } },
    })
    renderWithApp(<SiteHeader />, '/')

    fireEvent.click(await screen.findByRole('button', { name: 'Logga ut' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Något gick fel')
    expect(screen.getByRole('button', { name: 'Logga ut' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Logga in' })).not.toBeInTheDocument()
  })
})
