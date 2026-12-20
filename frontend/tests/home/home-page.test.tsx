// Tester för startsidan (pages/HomePage.tsx)
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { HomePage } from '../../src/pages/HomePage'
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

const stubBackendWithRooms = () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => sevenRooms,
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const stubBackendWithError = () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: false,
    status: 500,
    json: async () => ({ message: 'internt fel' }),
  })
  vi.stubGlobal('fetch', fetchMock)
}

const renderHomePage = () => {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  )
}

describe('HomePage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 5: Laddar siffrorna syns först och sedan 7, 2 och 0 med sina etiketter', async () => {
    stubBackendWithRooms()

    renderHomePage()

    expect(screen.getByRole('heading', { level: 3, name: 'Byggt för att aldrig krocka' })).toBeInTheDocument()
    expect(screen.getByText('I siffror')).toBeInTheDocument()
    expect(screen.getByText('Laddar siffrorna …')).toBeInTheDocument()

    const roomLabel = await screen.findByText('rum att boka')
    expect(roomLabel.closest('li')).toHaveTextContent('7')
    expect(screen.queryByText('Laddar siffrorna …')).not.toBeInTheDocument()

    const typeLabel = screen.getByText('rumstyper – konferens och arbetsplats')
    expect(typeLabel.closest('li')).toHaveTextContent('2')

    const doubleBookingLabel = screen.getByText('dubbelbokningar – servern kontrollerar varje bokning.')
    expect(doubleBookingLabel.closest('li')).toHaveTextContent('0')
  })

  it('kriterium 6: Något gick fel syns i role alert och etiketten rum att boka syns inte när backend svarar fel', async () => {
    stubBackendWithError()

    renderHomePage()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Något gick fel')
    expect(screen.queryByText('rum att boka')).not.toBeInTheDocument()
  })

  it('kriterium 7: HomePage anropar fetch med /api/rooms', async () => {
    const fetchMock = stubBackendWithRooms()

    renderHomePage()

    await screen.findByText('rum att boka')
    expect(fetchMock).toHaveBeenCalled()
    expect(fetchMock.mock.calls[0][0]).toBe('/api/rooms')
  })

  it('kriterium sidtitel: fliken visar "Start – Skär Coworking"', async () => {
    stubBackendWithRooms()

    renderHomePage()

    await screen.findByText('rum att boka')
    expect(document.title).toBe('Start – Skär Coworking')
  })
})
