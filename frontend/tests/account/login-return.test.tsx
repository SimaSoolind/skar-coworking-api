// Tester för inloggning från bokningsflödet: ?return=/book?… går tillbaka dit, farliga värden går till Mina bokningar
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { LoginPage } from '../../src/pages/LoginPage'
import type { PublicUser } from '../../src/types/public-user'
import { stubFetch } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }
const bookPath = '/book?date=2030-01-07&start=9&end=11&room=1'

const renderLoginWithReturn = (returnValue: string) => {
  stubFetch({
    'GET /api/me': { status: 401, body: { error: 'Inte inloggad' } },
    'POST /api/login': { status: 200, body: sima },
  })
  renderWithApp(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/book" element={<p>Bokningssidan i flödet</p>} />
      <Route path="/bookings" element={<p>Mina bokningar-sidan</p>} />
      <Route path="/admin" element={<p>Adminsidan</p>} />
    </Routes>,
    '/login?return=' + encodeURIComponent(returnValue),
  )
  fireEvent.change(screen.getByLabelText('Användarnamn'), { target: { value: 'sima' } })
  fireEvent.change(screen.getByLabelText('Lösenord'), { target: { value: 'hemligt123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Logga in' }))
}

describe('useLoginForm med return', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('Givet ?return=/book?… När hon loggat in Så visas Skickar dig tillbaka till bokningen… och hon går tillbaka', async () => {
    renderLoginWithReturn(bookPath)

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('Skickar dig tillbaka till bokningen…')
    expect(screen.getByRole('link', { name: 'Gå tillbaka till bokningen' })).toHaveAttribute('href', bookPath)
    expect(await screen.findByText('Bokningssidan i flödet', {}, { timeout: 3000 })).toBeInTheDocument()
  })

  it.each(['https://evil.example', '//evil.example', '/admin'])(
    'Givet farligt return-värde %s När hon loggat in Så går hon till Mina bokningar',
    async (dangerousValue) => {
      renderLoginWithReturn(dangerousValue)

      const status = await screen.findByRole('status')
      expect(status).not.toHaveTextContent('Skickar dig tillbaka till bokningen…')
      expect(screen.getByRole('link', { name: 'Gå till Mina bokningar' })).toHaveAttribute('href', '/bookings')
      expect(await screen.findByText('Mina bokningar-sidan', {}, { timeout: 3000 })).toBeInTheDocument()
      expect(screen.queryByText('Adminsidan')).not.toBeInTheDocument()
    },
  )

  it('Givet ingen return När hon loggat in Så går hon som förut till Mina bokningar', async () => {
    renderLoginWithReturn('')

    const status = await screen.findByRole('status')
    expect(status).not.toHaveTextContent('Skickar dig tillbaka till bokningen…')
    expect(await screen.findByText('Mina bokningar-sidan', {}, { timeout: 3000 })).toBeInTheDocument()
  })
})
