// Mina bokningar: listorna Kommande och Tidigare, och korten i dem
import * as myBookingsTexts from '../../texts/myBookingsTexts.ts'
import { findRoomName } from '../../texts/roomTexts.ts'
import type { Booking } from '../../types/booking.ts'
import type { BookingChoice } from '../../types/booking-flow.ts'
import type { BookingCardItem, SplitBookings } from '../../types/my-bookings.ts'
import type { Room } from '../../types/room.ts'
import { getBookingTimeText } from '../shared/bookingFlowTime.ts'
import { toLocalInputTime } from '../shared/bookingTime.ts'
import { getChangeSearchText, getChoicePath } from '../shared/bookingSearch.ts'

// Sant när bokningen har slutat. En bokning som slutar precis nu räknas som tidigare
export const isPastBooking = (booking: Booking, now: Date) => {
  const end = new Date(booking.end_time)
  return end <= now
}

// Sant när bokningen pågår just nu
export const isOngoingBooking = (booking: Booking, now: Date) => {
  const start = new Date(booking.start_time)
  const hasStarted = start <= now
  const hasEnded = isPastBooking(booking, now)
  return hasStarted && !hasEnded
}

// Tiden som ett tal (millisekunder), så att sort kan räkna med den
const toMilliseconds = (isoTime: string) => {
  const time = new Date(isoTime)
  return time.getTime()
}

// Till sort: den som börjar först kommer först
const soonestFirst = (first: Booking, second: Booking) => {
  return toMilliseconds(first.start_time) - toMilliseconds(second.start_time)
}

// Till sort: den som börjar sist kommer först
const latestFirst = (first: Booking, second: Booking) => {
  return toMilliseconds(second.start_time) - toMilliseconds(first.start_time)
}

// Delar bokningarna i två listor. Kommande: närmast först. Tidigare: senaste först
export const splitBookings = (bookings: Booking[], now: Date): SplitBookings => {
  const upcoming: Booking[] = []
  const past: Booking[] = []
  for (const booking of bookings) {
    if (isPastBooking(booking, now)) {
      past.push(booking)
    } else {
      upcoming.push(booking)
    }
  }
  upcoming.sort(soonestFirst)
  past.sort(latestFirst)
  return { upcoming, past }
}

// Dagen och timmarna för en bokning, så att Ändra tid kan fylla i dem.
// "2026-12-20T09:00": tecken 0–10 är dagen, tecken 11–13 är timmen
export const getBookingChoice = (booking: Booking): BookingChoice => {
  const localStart = toLocalInputTime(booking.start_time)
  const localEnd = toLocalInputTime(booking.end_time)
  const date = localStart.slice(0, 10)
  const startHour = Number(localStart.slice(11, 13))
  const endHour = Number(localEnd.slice(11, 13))
  return { date, startHour, endHour }
}

// Adressen för Ändra tid, till exempel ?change=10
export const getChangePath = (booking: Booking) => {
  const choice = getBookingChoice(booking)
  const choicePath = getChoicePath(choice, booking.room_id)
  const changeText = getChangeSearchText(booking.id)
  return choicePath + changeText
}

// Ett kort, klart att visa. Tidigare bokningar har inga knappar
export const buildBookingCard = (booking: Booking, rooms: Room[], now: Date): BookingCardItem => {
  const room = rooms.find((roomInList) => roomInList.id === booking.room_id)
  const roomName = findRoomName(rooms, booking.room_id)
  const timeText = getBookingTimeText(booking.start_time, booking.end_time)
  const detailText = myBookingsTexts.getBookingDetailText(room)
  const isOngoing = isOngoingBooking(booking, now)
  const canChange = !isPastBooking(booking, now)
  const changePath = getChangePath(booking)
  const changeLabel = myBookingsTexts.getChangeLabel(roomName, timeText)
  const cancelLabel = myBookingsTexts.getCancelLabel(roomName, timeText)
  return {
    id: booking.id,
    roomId: booking.room_id,
    roomName,
    timeText,
    detailText,
    isOngoing,
    canChange,
    changePath,
    changeLabel,
    cancelLabel,
  }
}

// Korten i fliken som är vald: Kommande eller Tidigare
export const buildTabCards = (
  splitLists: SplitBookings,
  isPastTab: boolean,
  rooms: Room[],
  now: Date,
): BookingCardItem[] => {
  let bookingsInTab = splitLists.upcoming
  if (isPastTab) {
    bookingsInTab = splitLists.past
  }
  return bookingsInTab.map((booking) => buildBookingCard(booking, rooms, now))
}

// Texten om ordningen: "Närmast först" eller "Senaste först"
export const getOrderText = (isPastTab: boolean) => {
  if (isPastTab) {
    return myBookingsTexts.pastOrderText
  }
  return myBookingsTexts.upcomingOrderText
}

// Rubriken på notisen när admin har tagit bort en av mina bokningar. '' = ingen notis.
// Ingen notis om bokningen inte finns i listan, eller om jag avbokade den själv
export const getRemovedTitle = (
  bookings: Booking[],
  removedBookingId: number,
  cancelledBookingId: number,
  rooms: Room[],
) => {
  const removedBooking = bookings.find((booking) => booking.id === removedBookingId)
  if (removedBooking === undefined) {
    return ''
  }
  const isMyOwnCancel = removedBooking.id === cancelledBookingId
  if (isMyOwnCancel) {
    return ''
  }
  const roomName = findRoomName(rooms, removedBooking.room_id)
  return myBookingsTexts.getRemovedNoticeTitle(roomName)
}
