// Tester för inloggningssidan: lyckad inloggning, fel från backend och tomma fält
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { LoginPage } from '../../src/pages/LoginPage'
import type { PublicUser } from '../../src/types/public-user'
import { findCalls, readSentBody, stubFetch } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }
const notLoggedIn = { status: 401, body: { error: 'Inte inloggad' } }

const renderLoginPage = () => {
  renderWithApp(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/bookings" element={<p>Bokningssidan</p>} />
    </Routes>,
    '/login',
  )
}

describe('LoginPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium sidtitel: fliken visar "Logga in – Skär Coworking"', async () => {
    stubFetch({ 'GET /api/me': notLoggedIn })

    renderLoginPage()

    await screen.findByRole('button', { name: 'Logga in' })
    expect(document.title).toBe('Logga in – Skär Coworking')
  })

  it('kriterium 14: rätt uppgifter visar Du är inloggad och byter efter 1,5 s till Bokningssidan', async () => {
    stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/login': { status: 200, body: sima },
    })
    renderLoginPage()

    fireEvent.change(screen.getByLabelText('Användarnamn'), { target: { value: 'sima' } })
    fireEvent.change(screen.getByLabelText('Lösenord'), { target: { value: 'hemligt123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Logga in' }))

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('Du är inloggad')
    expect(screen.queryByText('Bokningssidan')).not.toBeInTheDocument()
    expect(await screen.findByText('Bokningssidan', {}, { timeout: 3000 })).toBeInTheDocument()
  })

  it('kriterium 15: 401 visar backendens text i felsammanfattningen som har fokus', async () => {
    stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/login': { status: 401, body: { error: 'Fel användarnamn eller lösenord' } },
    })
    renderLoginPage()

    fireEvent.change(screen.getByLabelText('Användarnamn'), { target: { value: 'sima' } })
    fireEvent.change(screen.getByLabelText('Lösenord'), { target: { value: 'fel' } })
    fireEvent.click(screen.getByRole('button', { name: 'Logga in' }))

    expect(await screen.findByText('Det gick inte att logga in')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fel användarnamn eller lösenord' })).toBeInTheDocument()
    await waitFor(() => {
      expect(document.getElementById('error-summary')).toHaveFocus()
    })
    expect(screen.getByLabelText('Lösenord')).toHaveValue('')
  })

  it('kriterium 16: tomma fält skickas inte till backend och feltexterna visas', async () => {
    const fetchMock = stubFetch({ 'GET /api/me': notLoggedIn })
    renderLoginPage()

    fireEvent.click(screen.getByRole('button', { name: 'Logga in' }))

    expect(await screen.findByText('Det finns 2 fel')).toBeInTheDocument()
    expect(screen.getAllByText('Fyll i ditt användarnamn.').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Fyll i ditt lösenord.').length).toBeGreaterThan(0)
    expect(findCalls(fetchMock, 'POST', '/api/login')).toHaveLength(0)
  })

  it('Givet 429 När man loggar in Så visas backendens text i role alert och knappen är låst', async () => {
    stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/login': { status: 429, body: { error: 'För många försök' } },
    })
    renderLoginPage()

    fireEvent.change(screen.getByLabelText('Användarnamn'), { target: { value: 'sima' } })
    fireEvent.change(screen.getByLabelText('Lösenord'), { target: { value: 'fel' } })
    fireEvent.click(screen.getByRole('button', { name: 'Logga in' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('För många försök')
    expect(screen.getByRole('button', { name: 'Logga in' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByLabelText('Användarnamn')).toHaveValue('sima')
  })

  it('Givet låst knapp efter 429 När man klickar igen Så skickas inget nytt anrop', async () => {
    const fetchMock = stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/login': { status: 429, body: { error: 'För många försök' } },
    })
    renderLoginPage()

    fireEvent.change(screen.getByLabelText('Användarnamn'), { target: { value: 'sima' } })
    fireEvent.change(screen.getByLabelText('Lösenord'), { target: { value: 'fel' } })
    fireEvent.click(screen.getByRole('button', { name: 'Logga in' }))
    await screen.findByRole('alert')
    fireEvent.click(screen.getByRole('button', { name: 'Logga in' }))

    expect(findCalls(fetchMock, 'POST', '/api/login')).toHaveLength(1)
  })

  it('Givet ifyllda fält När man loggar in Så skickas bara username och password i body', async () => {
    const fetchMock = stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/login': { status: 200, body: sima },
    })
    renderLoginPage()

    fireEvent.change(screen.getByLabelText('Användarnamn'), { target: { value: 'sima' } })
    fireEvent.change(screen.getByLabelText('Lösenord'), { target: { value: 'hemligt123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Logga in' }))
    await screen.findByRole('status')

    const calls = findCalls(fetchMock, 'POST', '/api/login')
    const sentBody = readSentBody(calls[0])
    expect(sentBody).toEqual({ username: 'sima', password: 'hemligt123' })
  })

  it('Givet lyckad inloggning När den är klar Så finns inget i localStorage eller sessionStorage', async () => {
    stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/login': { status: 200, body: { ...sima, token: 'hemlig-token' } },
    })
    renderLoginPage()

    fireEvent.change(screen.getByLabelText('Användarnamn'), { target: { value: 'sima' } })
    fireEvent.change(screen.getByLabelText('Lösenord'), { target: { value: 'hemligt123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Logga in' }))
    await screen.findByRole('status')

    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  })
})
