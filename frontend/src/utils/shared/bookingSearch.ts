// Bokningen sparas i adressen medan du loggar in, till exempel ?date=2026-12-20&start=9&end=11&room=1
import type { BookingChoice, BookingSearch, BookingStepName } from '../../types/booking-flow.ts'
import { closingHour, isRealDate, openingHour } from './bookingFlowTime.ts'

// Dag och timmar ur adressen. Något fel (till exempel 2026-13-45 eller klockan 25) = null.
// Varför: vem som helst kan skriva vad som helst i adressen
export const readChoiceFromSearch = (search: URLSearchParams): BookingChoice | null => {
  const date = search.get('date') ?? ''
  const startHour = Number(search.get('start'))
  const endHour = Number(search.get('end'))
  const isDateOk = isRealDate(date)
  const isStartOk = Number.isInteger(startHour) && startHour >= openingHour && startHour < closingHour
  const isEndOk = Number.isInteger(endHour) && endHour > startHour && endHour <= closingHour
  if (isDateOk && isStartOk && isEndOk) {
    return { date, startHour, endHour }
  }
  return null
}

// Ett id ur adressen, till exempel ?room=3. Saknas eller fel = 0
const readIdFromSearch = (search: URLSearchParams, name: string) => {
  const id = Number(search.get(name))
  const isIdOk = Number.isSafeInteger(id) && id > 0
  if (isIdOk) {
    return id
  }
  return 0
}

// Rummet ur adressen, till exempel ?room=3
export const readRoomIdFromSearch = (search: URLSearchParams) => {
  return readIdFromSearch(search, 'room')
}

// Läser allt ur adressen: dag och tid, rummet och bokningen som ändras (?change=10)
export const readBookingSearch = (searchText: string): BookingSearch => {
  const search = new URLSearchParams(searchText)
  const choice = readChoiceFromSearch(search)
  const roomId = readRoomIdFromSearch(search)
  const changeBookingId = readIdFromSearch(search, 'change')
  return { choice, roomId, changeBookingId }
}

// Vilket steg sidan börjar på. Ny bokning med tid och rum: steg 3 (bekräfta). Annars steg 1 (tid)
export const getStartStep = (savedSearch: BookingSearch): BookingStepName => {
  const isNewBooking = savedSearch.changeBookingId === 0
  const hasTime = savedSearch.choice !== null
  const hasRoom = savedSearch.roomId > 0
  if (isNewBooking && hasTime && hasRoom) {
    return 'confirm'
  }
  return 'time'
}

// Adressen tillbaka till bokningen efter inloggningen
export const getChoicePath = (choice: BookingChoice, roomId: number) => {
  const timeText = 'date=' + choice.date + '&start=' + choice.startHour + '&end=' + choice.endHour
  return '/book?' + timeText + '&room=' + roomId
}

// Ändrar du en bokning: "&change=10". Ny bokning (0): ingen text
export const getChangeSearchText = (changeBookingId: number) => {
  if (changeBookingId > 0) {
    return '&change=' + changeBookingId
  }
  return ''
}
