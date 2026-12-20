// Tester för sidan Skapa konto: lyckat konto och fel från backend
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { RegisterPage } from '../../src/pages/RegisterPage'
import { findCalls, readSentBody, stubFetch } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const notLoggedIn = { status: 401, body: { error: 'Inte inloggad' } }

const fillAndSubmit = () => {
  fireEvent.change(screen.getByLabelText('Användarnamn'), { target: { value: 'sima' } })
  fireEvent.change(screen.getByLabelText('Lösenord'), { target: { value: 'kort' } })
  fireEvent.click(screen.getByRole('button', { name: 'Skapa konto' }))
}

describe('RegisterPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kriterium sidtitel: fliken visar "Skapa konto – Skär Coworking"', async () => {
    stubFetch({ 'GET /api/me': notLoggedIn })

    renderWithApp(<RegisterPage />, '/register')

    await screen.findByRole('button', { name: 'Skapa konto' })
    expect(document.title).toBe('Skapa konto – Skär Coworking')
  })

  it('kriterium 17: 201 och inloggning visar Kontot är skapat och välkomsttexten i role status', async () => {
    stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/register': { status: 201, body: { id: 1, username: 'sima', role: 'User' } },
      'POST /api/login': { status: 200, body: { id: 1, username: 'sima', role: 'User' } },
    })
    renderWithApp(<RegisterPage />, '/register')

    fillAndSubmit()

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('Kontot är skapat')
    expect(status).toHaveTextContent('Välkommen, sima! Du är inloggad och kan boka ett rum direkt.')
  })

  it('kriterium 18: 409 visar backendens text i felsammanfattningen som har fokus', async () => {
    stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/register': { status: 409, body: { error: 'Användarnamnet är upptaget' } },
    })
    renderWithApp(<RegisterPage />, '/register')

    fillAndSubmit()

    expect(await screen.findByText('Det finns 1 fel')).toBeInTheDocument()
    expect(screen.getAllByText('Användarnamnet är upptaget')).toHaveLength(2)
    await waitFor(() => {
      expect(document.getElementById('error-summary')).toHaveFocus()
    })
    expect(screen.getByLabelText('Användarnamn')).toHaveAttribute('aria-invalid', 'true')
  })

  it('kriterium 19: 400 visar backendens text om lösenordet i sammanfattningen och vid fältet', async () => {
    stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/register': {
        status: 400,
        body: { error: 'Lösenordet måste ha minst 8 tecken' },
      },
    })
    renderWithApp(<RegisterPage />, '/register')

    fillAndSubmit()

    const texts = await screen.findAllByText('Lösenordet måste ha minst 8 tecken')
    expect(texts).toHaveLength(2)
    expect(screen.getByLabelText('Lösenord')).toHaveAttribute('aria-invalid', 'true')
  })

  it('Givet ifyllda fält När man skapar konto Så skickas bara username och password i body', async () => {
    const fetchMock = stubFetch({
      'GET /api/me': notLoggedIn,
      'POST /api/register': { status: 201, body: { id: 1, username: 'sima', role: 'User' } },
      'POST /api/login': { status: 200, body: { id: 1, username: 'sima', role: 'User' } },
    })
    renderWithApp(<RegisterPage />, '/register')

    fillAndSubmit()
    await screen.findByRole('status')

    const calls = findCalls(fetchMock, 'POST', '/api/register')
    const sentBody = readSentBody(calls[0])
    expect(sentBody).toEqual({ username: 'sima', password: 'kort' })
  })

  it('Givet tomma fält När man skapar konto Så skickas inget till backend och feltexterna visas', async () => {
    const fetchMock = stubFetch({ 'GET /api/me': notLoggedIn })
    renderWithApp(<RegisterPage />, '/register')

    fireEvent.click(screen.getByRole('button', { name: 'Skapa konto' }))

    expect(await screen.findByText('Det finns 2 fel')).toBeInTheDocument()
    expect(findCalls(fetchMock, 'POST', '/api/register')).toHaveLength(0)
  })
})
