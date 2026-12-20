// Tester för sidan Rum (pages/RoomsPage.tsx)
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { RoomsPage } from '../../src/pages/RoomsPage'

const holmen = { id: 1, name: 'Holmen', capacity: 8, type: 'conference' }
const viken = { id: 3, name: 'Viken', capacity: 1, type: 'workspace' }

const stubBackendWithRooms = (rooms: object[]) => {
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
    json: async () => ({ message: 'select * from rooms failed' }),
  })
  vi.stubGlobal('fetch', fetchMock)
}

const renderRoomsPage = () => {
  return render(
    <MemoryRouter>
      <RoomsPage />
    </MemoryRouter>,
  )
}

describe('RoomsPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium 8: visar båda namnen, typtexten och platserna när det finns två rum', async () => {
    stubBackendWithRooms([holmen, viken])

    renderRoomsPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Rum' })).toBeInTheDocument()
    expect(screen.getByText('Laddar rummen …')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 3, name: 'Holmen' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Viken' })).toBeInTheDocument()
    expect(screen.getAllByText('Konferensrum').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Arbetsplats').length).toBeGreaterThan(0)
    expect(screen.getByText('Upp till 8 personer')).toBeInTheDocument()
    expect(screen.getByText('1 person')).toBeInTheDocument()
  })

  it('kriterium 9: varje rumsbild är dekorativ med tom alt-text och rätt källa', async () => {
    stubBackendWithRooms([holmen, viken])

    const view = renderRoomsPage()

    await screen.findByRole('heading', { level: 3, name: 'Holmen' })
    const holmenImage = view.container.querySelector('img[src="/rooms/1.jpg"]')
    const vikenImage = view.container.querySelector('img[src="/rooms/3.jpg"]')
    expect(holmenImage).toHaveAttribute('alt', '')
    expect(vikenImage).toHaveAttribute('alt', '')
  })

  it('kriterium 10: visar Något gick fel i role alert och inget tekniskt fel när backend svarar fel', async () => {
    stubBackendWithError()

    renderRoomsPage()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Något gick fel')
    expect(screen.queryByText(/select \* from rooms/)).not.toBeInTheDocument()
    expect(screen.queryByText(/500/)).not.toBeInTheDocument()
  })

  it('kriterium 11: säkerhet XSS, namnet med script visas som text och inget script-element skapas', async () => {
    const scriptName = '<script>alert(1)</script>'
    stubBackendWithRooms([{ id: 1, name: scriptName, capacity: 8, type: 'conference' }])

    const view = renderRoomsPage()

    expect(await screen.findByText(scriptName)).toBeInTheDocument()
    expect(view.container.querySelector('script')).toBeNull()
  })

  it('kriterium sidtitel: fliken visar "Rum – Skär Coworking"', async () => {
    stubBackendWithRooms([holmen, viken])

    renderRoomsPage()

    await screen.findByText('Holmen')
    expect(document.title).toBe('Rum – Skär Coworking')
  })
})
