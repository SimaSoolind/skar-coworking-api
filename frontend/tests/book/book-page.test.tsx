// Tester för sidan /book: hela flödet (Epik 3, story 3.1–3.4) med låtsas-svar från backend
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { BookPage } from '../../src/pages/BookPage'
import type { PublicUser } from '../../src/types/public-user'
import { toChoiceIsoTime } from '../../src/utils/shared/bookingFlowTime'
import { findCalls, readSentBody, stubFetch } from '../helpers/helpers'
import type { FakeResponse, FetchMock } from '../helpers/helpers'
import { renderWithApp } from '../helpers/renderWithApp'

const sima: PublicUser = { id: 1, username: 'sima', role: 'User' }
const holmen = { id: 1, name: 'Holmen', capacity: 8, type: 'conference' }
const viken = { id: 3, name: 'Viken', capacity: 1, type: 'workspace' }
const loggedIn: FakeResponse = { status: 200, body: sima }
const notLoggedIn: FakeResponse = { status: 401, body: { error: 'Inte inloggad' } }
const confirmPath = '/book?date=2030-01-07&start=9&end=11&room=1'

const renderBookPage = (startPath: string) => {
  renderWithApp(
    <Routes>
      <Route path="/book" element={<BookPage />} />
    </Routes>,
    startPath,
  )
}

const stubBackend = (meResponse: FakeResponse, bookingResponse: FakeResponse) => {
  return stubFetch({
    'GET /api/me': meResponse,
    'GET /api/rooms': { status: 200, body: [holmen, viken] },
    'POST /api/bookings': bookingResponse,
  })
}

const clickConfirm = async () => {
  fireEvent.click(await screen.findByRole('button', { name: 'Bekräfta bokning' }))
}

describe('BookPage: hela flödet', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('Givet sidan Boka När den visas Så visar fliken "Boka – Skär Coworking"', async () => {
    stubBackend(notLoggedIn, { status: 201, body: {} })

    renderBookPage('/book')

    await screen.findByRole('heading', { level: 1, name: 'Boka ett rum' })
    expect(document.title).toBe('Boka – Skär Coworking')
  })

  it('Givet inloggad användare När hon väljer dag, rum och bekräftar Så visas kvittot med data från svaret', async () => {
    const answerStart = toChoiceIsoTime('2030-01-08', 13)
    const answerEnd = toChoiceIsoTime('2030-01-08', 15)
    const fetchMock = stubBackend(loggedIn, {
      status: 201,
      body: { id: 10, user_id: 1, room_id: 3, start_time: answerStart, end_time: answerEnd },
    })
    renderBookPage('/book')

    expect(screen.getByRole('heading', { level: 1, name: 'Boka ett rum' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2030-01-07' } })
    fireEvent.change(screen.getByLabelText('Från'), { target: { value: '9' } })
    fireEvent.change(screen.getByLabelText('Till'), { target: { value: '11' } })
    fireEvent.click(screen.getByRole('button', { name: 'Visa rum' }))
    expect(await screen.findByRole('heading', { level: 2, name: 'Rum för mån 7 jan, 09:00–11:00' })).toBeInTheDocument()
    fireEvent.click(await screen.findByRole('button', { name: 'Välj Holmen' }))
    expect(await screen.findByRole('heading', { name: 'Stämmer det här?' })).toBeInTheDocument()
    expect(screen.getByText('Holmen · mån 7 jan, 09:00–11:00 · upp till 8 personer')).toBeInTheDocument()
    await clickConfirm()

    expect(await screen.findByRole('heading', { name: 'Klart! Ditt rum är bokat.' })).toBeInTheDocument()
    expect(screen.getByText(/^Viken · tis 8 jan, 13:00–15:00/)).toBeInTheDocument()
    expect(screen.queryByText(/^Holmen · mån 7 jan/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Visa mina bokningar' })).toHaveAttribute('href', '/bookings')
    expect(screen.getByRole('button', { name: 'Boka ett till' })).toBeInTheDocument()
    const calls = findCalls(fetchMock, 'POST', '/api/bookings')
    expect(calls).toHaveLength(1)
    const body = readSentBody(calls[0])
    expect(body).toEqual({
      room_id: 1,
      start_time: toChoiceIsoTime('2030-01-07', 9),
      end_time: toChoiceIsoTime('2030-01-07', 11),
    })
    expect(body).not.toHaveProperty('user_id')
  })

  it('Givet svar 409 När hon bekräftar Så visas backendens text och knappen Välj ett annat rum', async () => {
    stubBackend(loggedIn, { status: 409, body: { error: 'Rummet är redan bokat den tiden' } })
    renderBookPage(confirmPath)

    await clickConfirm()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Någon hann boka rummet före dig')
    expect(alert).toHaveTextContent('Rummet är redan bokat den tiden')
    expect(screen.queryByRole('button', { name: 'Bekräfta bokning' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Välj ett annat rum' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ändra dag och tid' })).toBeInTheDocument()
  })

  it('Givet svar 409 När hon väljer Välj ett annat rum Så visas rummen igen med samma val', async () => {
    stubBackend(loggedIn, { status: 409, body: { error: 'Rummet är redan bokat den tiden' } })
    renderBookPage(confirmPath)
    await clickConfirm()

    fireEvent.click(await screen.findByRole('button', { name: 'Välj ett annat rum' }))

    expect(await screen.findByRole('heading', { name: 'Rum för mån 7 jan, 09:00–11:00' })).toBeInTheDocument()
  })

  it('Givet svar 401 När hon bekräftar Så glöms användaren och hon ser utloggad-rutan med backendens text', async () => {
    stubBackend(loggedIn, { status: 401, body: { error: 'Du måste logga in' } })
    renderBookPage(confirmPath)

    await clickConfirm()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Du har blivit utloggad. Logga in igen, så sparas ditt val.')
    expect(alert).toHaveTextContent('Du måste logga in')
    expect(screen.queryByRole('button', { name: 'Bekräfta bokning' })).not.toBeInTheDocument()
    const loginLink = screen.getByRole('link', { name: 'Logga in igen' })
    expect(loginLink).toHaveAttribute('href', '/login?return=' + encodeURIComponent(confirmPath))
  })

  it('Givet svar 500 När hon bekräftar Så visas Något gick fel och Försök igen, utan backendens SQL-text', async () => {
    stubBackend(loggedIn, { status: 500, body: { error: 'select * from bookings failed' } })
    renderBookPage(confirmPath)

    await clickConfirm()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Bokningen är inte gjord. Ditt val finns kvar.')
    expect(alert).toHaveTextContent('Något gick fel')
    expect(alert).not.toHaveTextContent('select')
    expect(screen.getByRole('button', { name: 'Försök igen' })).toBeInTheDocument()
  })

  it('Givet svar 400 När hon bekräftar Så visas backendens korta text', async () => {
    stubBackend(loggedIn, { status: 400, body: { error: 'Sluttiden måste vara efter starttiden' } })
    renderBookPage(confirmPath)

    await clickConfirm()

    expect(await screen.findByRole('alert')).toHaveTextContent('Sluttiden måste vara efter starttiden')
  })

  it('Givet svar 403 När hon bekräftar Så visas backendens korta text', async () => {
    stubBackend(loggedIn, { status: 403, body: { error: 'Du får inte göra detta' } })
    renderBookPage(confirmPath)

    await clickConfirm()

    expect(await screen.findByRole('alert')).toHaveTextContent('Du får inte göra detta')
  })

  it('Givet att hon inte är inloggad När hon kommer till steg 3 Så finns en inloggningslänk med return och ingen bekräfta-knapp', async () => {
    const fetchMock = stubBackend(notLoggedIn, { status: 201, body: {} })
    renderBookPage(confirmPath)

    const loginLink = await screen.findByRole('link', { name: 'Logga in' })

    expect(loginLink).toHaveAttribute('href', '/login?return=' + encodeURIComponent(confirmPath))
    expect(screen.getByText('Logga in för att bekräfta. Ditt val sparas.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Skapa konto' })).toHaveAttribute('href', '/register')
    expect(screen.queryByRole('button', { name: 'Bekräfta bokning' })).not.toBeInTheDocument()
    expect(findCalls(fetchMock, 'POST', '/api/bookings')).toHaveLength(0)
  })

  it('Givet dubbelklick på Bekräfta bokning När bokningen är på väg Så skickas den bara en gång', async () => {
    let answerBooking: (response: object) => void = () => {}
    const waitingAnswer = new Promise<object>((resolve) => {
      answerBooking = resolve
    })
    const fetchMock = vi.fn(async (url: string, options?: RequestInit) => {
      const method = options?.method ?? 'GET'
      if (url === '/api/me') {
        return { ok: true, status: 200, json: async () => sima }
      }
      if (url === '/api/rooms') {
        return { ok: true, status: 200, json: async () => [holmen, viken] }
      }
      if (method === 'POST' && url === '/api/bookings') {
        const answer = await waitingAnswer
        return { ok: true, status: 201, json: async () => answer }
      }
      throw new Error('Inget låtsas-svar för ' + method + ' ' + url)
    })
    vi.stubGlobal('fetch', fetchMock)
    renderBookPage(confirmPath)

    const confirmButton = await screen.findByRole('button', { name: 'Bekräfta bokning' })
    fireEvent.click(confirmButton)
    fireEvent.click(confirmButton)

    await waitFor(() => {
      expect(confirmButton).toHaveAttribute('aria-busy', 'true')
    })
    answerBooking({
      id: 10,
      user_id: 1,
      room_id: 1,
      start_time: toChoiceIsoTime('2030-01-07', 9),
      end_time: toChoiceIsoTime('2030-01-07', 11),
    })
    expect(await screen.findByRole('heading', { name: 'Klart! Ditt rum är bokat.' })).toBeInTheDocument()
    // Varför "as unknown as": den här låtsas-fetch är egen, inte från stubFetch
    expect(findCalls(fetchMock as unknown as FetchMock, 'POST', '/api/bookings')).toHaveLength(1)
  })

  it('Givet att hon byter steg När steget visas Så får stegets rubrik fokus', async () => {
    stubBackend(loggedIn, { status: 201, body: {} })
    renderBookPage('/book')
    fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2030-01-07' } })
    fireEvent.change(screen.getByLabelText('Från'), { target: { value: '9' } })
    fireEvent.change(screen.getByLabelText('Till'), { target: { value: '11' } })

    fireEvent.click(screen.getByRole('button', { name: 'Visa rum' }))

    const roomsHeading = await screen.findByRole('heading', { name: /^Rum för/ })
    await waitFor(() => {
      expect(roomsHeading).toHaveFocus()
    })
    fireEvent.click(await screen.findByRole('button', { name: 'Välj Holmen' }))
    const confirmHeading = await screen.findByRole('heading', { name: 'Stämmer det här?' })
    await waitFor(() => {
      expect(confirmHeading).toHaveFocus()
    })
  })

  it('Givet svar 409 När felrutan visas Så får den fokus', async () => {
    stubBackend(loggedIn, { status: 409, body: { error: 'Rummet är redan bokat den tiden' } })
    renderBookPage(confirmPath)

    await clickConfirm()

    const alert = await screen.findByRole('alert')
    await waitFor(() => {
      expect(alert).toHaveFocus()
    })
  })

  it('Givet ?room=99 som inte finns När sidan öppnas Så visas rummen i steg 2 och ingen bekräfta-knapp', async () => {
    stubBackend(loggedIn, { status: 201, body: {} })
    renderBookPage('/book?date=2030-01-07&start=9&end=11&room=99')

    expect(await screen.findByRole('heading', { name: 'Rum för mån 7 jan, 09:00–11:00' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Stämmer det här?' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Bekräfta bokning' })).not.toBeInTheDocument()
  })

  it('Givet ?room=abc När sidan öppnas Så börjar flödet i steg 1', async () => {
    stubBackend(loggedIn, { status: 201, body: {} })
    renderBookPage('/book?date=2030-01-07&start=9&end=11&room=abc')

    expect(await screen.findByRole('heading', { name: 'Dag och tid' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Stämmer det här?' })).not.toBeInTheDocument()
  })

  it('Givet en sluttid före starttiden När hon trycker Visa rum Så visas felet och inget steg byts', async () => {
    stubBackend(loggedIn, { status: 201, body: {} })
    renderBookPage('/book')
    fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2030-01-07' } })
    fireEvent.change(screen.getByLabelText('Från'), { target: { value: '11' } })
    fireEvent.change(screen.getByLabelText('Till'), { target: { value: '9' } })

    fireEvent.click(screen.getByRole('button', { name: 'Visa rum' }))

    expect(await screen.findByText('Det finns 1 fel')).toBeInTheDocument()
    expect(screen.getAllByText('Sluttiden måste vara efter starttiden.').length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { name: 'Dag och tid' })).toBeInTheDocument()
  })
})

describe('BookPage: ändra tid med ?change=<id>', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const changePath = '/book?date=2030-01-07&start=9&end=11&room=1&change=10'

  const clickThroughToConfirm = async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Visa rum' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Välj Holmen' }))
    await clickConfirm()
  }

  it('Givet change=10 När steg 3 bekräftas Så skickas PUT /api/bookings/10 med bara room_id, start_time och end_time', async () => {
    const savedBooking = {
      id: 10,
      user_id: 1,
      room_id: 1,
      start_time: toChoiceIsoTime('2030-01-07', 9),
      end_time: toChoiceIsoTime('2030-01-07', 11),
    }
    const fetchMock = stubFetch({
      'GET /api/me': loggedIn,
      'GET /api/rooms': { status: 200, body: [holmen, viken] },
      'PUT /api/bookings/10': { status: 200, body: savedBooking },
    })
    renderBookPage(changePath)

    await clickThroughToConfirm()

    await screen.findByRole('heading', { name: 'Klart! Ditt rum är bokat.' })
    const calls = findCalls(fetchMock, 'PUT', '/api/bookings/10')
    expect(calls).toHaveLength(1)
    const body = readSentBody(calls[0])
    expect(body).toEqual({
      room_id: 1,
      start_time: toChoiceIsoTime('2030-01-07', 9),
      end_time: toChoiceIsoTime('2030-01-07', 11),
    })
    expect(body).not.toHaveProperty('user_id')
    expect(findCalls(fetchMock, 'POST', '/api/bookings')).toHaveLength(0)
  })

  it('Givet change=abc När steg 3 bekräftas Så ignoreras change och POST /api/bookings skickas', async () => {
    const fetchMock = stubBackend(loggedIn, {
      status: 201,
      body: {
        id: 11,
        user_id: 1,
        room_id: 1,
        start_time: toChoiceIsoTime('2030-01-07', 9),
        end_time: toChoiceIsoTime('2030-01-07', 11),
      },
    })
    renderBookPage('/book?date=2030-01-07&start=9&end=11&room=1&change=abc')

    await clickConfirm()

    await screen.findByRole('heading', { name: 'Klart! Ditt rum är bokat.' })
    expect(findCalls(fetchMock, 'POST', '/api/bookings')).toHaveLength(1)
    expect(fetchMock.mock.calls.filter((call) => call[1]?.method === 'PUT')).toHaveLength(0)
  })
})
