// Admin – översikt: hur många rum som är bokade, sökningen och raderna i listan
import * as adminTexts from '../../texts/adminTexts.ts'
import { findRoomName } from '../../texts/roomTexts.ts'
import type { AdminBooking, AdminBookingItem, Occupancy } from '../../types/admin.ts'
import type { Room } from '../../types/room.ts'
import { getBookingTimeText, toDateText } from '../shared/bookingFlowTime.ts'

// Dagen i lokal tid, till exempel "2026-11-16"
const getBookingDate = (booking: AdminBooking) => {
  const start = new Date(booking.start_time)
  return toDateText(start)
}

// Sant när bokningen pågår just nu
const isBookedNow = (booking: AdminBooking, now: Date) => {
  const start = new Date(booking.start_time)
  const end = new Date(booking.end_time)
  const hasStarted = start <= now
  const hasEnded = end <= now
  return hasStarted && !hasEnded
}

// Hur många olika rum som finns bland bokningarna. Samma rum räknas bara en gång
const countRooms = (bookings: AdminBooking[]) => {
  const roomIds: number[] = []
  for (const booking of bookings) {
    const isNewRoom = !roomIds.includes(booking.room_id)
    if (isNewRoom) {
      roomIds.push(booking.room_id)
    }
  }
  return roomIds.length
}

// En stapel per rum. Bokade rum först (rosa), sedan lediga (gröna)
const buildOccupancy = (bookedCount: number, rooms: Room[]): Occupancy => {
  const bars: boolean[] = []
  for (let barNumber = 0; barNumber < rooms.length; barNumber++) {
    bars.push(barNumber < bookedCount)
  }
  const countText = adminTexts.getOccupancyCountText(bookedCount, rooms.length)
  return { countText, bars }
}

// Rum som är bokade just nu
export const getOccupancyNow = (bookings: AdminBooking[], rooms: Room[], now: Date): Occupancy => {
  const bookedNow = bookings.filter((booking) => isBookedNow(booking, now))
  const bookedCount = countRooms(bookedNow)
  return buildOccupancy(bookedCount, rooms)
}

// Rum som har minst en bokning i dag
export const getOccupancyToday = (bookings: AdminBooking[], rooms: Room[], now: Date): Occupancy => {
  const today = toDateText(now)
  const bookedToday = bookings.filter((booking) => getBookingDate(booking) === today)
  const bookedCount = countRooms(bookedToday)
  return buildOccupancy(bookedCount, rooms)
}

// Klockan just nu som text, till exempel "09:30"
export const getClockText = (now: Date) => {
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return hours + ':' + minutes
}

// Till sort: tidigast först
const earliestFirst = (first: AdminBooking, second: AdminBooking) => {
  return first.start_time.localeCompare(second.start_time)
}

// Tom sökning, rum 0 och tomt datum = alla. Tidigast först
export const filterAdminBookings = (
  bookings: AdminBooking[],
  searchText: string,
  roomId: number,
  date: string,
): AdminBooking[] => {
  const search = searchText.trim().toLowerCase()
  const matchingBookings = bookings.filter((booking) => {
    const isNameMatch = booking.username.toLowerCase().includes(search)
    const isRoomMatch = roomId === 0 || booking.room_id === roomId
    const isDateMatch = date === '' || getBookingDate(booking) === date
    return isNameMatch && isRoomMatch && isDateMatch
  })
  return matchingBookings.sort(earliestFirst)
}

// En rad i listan, klar att visa
export const buildAdminBookingItem = (booking: AdminBooking, rooms: Room[]): AdminBookingItem => {
  const roomName = findRoomName(rooms, booking.room_id)
  const timeText = getBookingTimeText(booking.start_time, booking.end_time)
  const removeLabel = adminTexts.getRemoveBookingLabel(roomName, booking.username, timeText)
  const dialogText = adminTexts.getRemoveBookingDialogText(roomName, booking.username, timeText)
  return {
    id: booking.id,
    roomId: booking.room_id,
    roomName,
    username: booking.username,
    timeText,
    removeLabel,
    dialogText,
  }
}

// Raderna som syns i listan: sökningen först, sedan klara att visa
export const buildAdminBookingItems = (
  bookings: AdminBooking[],
  rooms: Room[],
  searchText: string,
  roomId: number,
  date: string,
): AdminBookingItem[] => {
  const shownBookings = filterAdminBookings(bookings, searchText, roomId, date)
  return shownBookings.map((booking) => buildAdminBookingItem(booking, rooms))
}

// "Inga bokningar i dag." bara när inget filter är valt
export const getEmptyText = (searchText: string, roomId: number, date: string, now: Date) => {
  const isToday = date === toDateText(now)
  const hasNoFilter = searchText === '' && roomId === 0
  if (isToday && hasNoFilter) {
    return adminTexts.noBookingsTodayText
  }
  return adminTexts.noBookingsText
}

// "Hämtar bokningar…" medan listan laddar, sedan "5 bokningar · tidigast först"
export const getListStatusText = (isLoading: boolean, count: number) => {
  if (isLoading) {
    return adminTexts.loadingBookingsText
  }
  return adminTexts.getBookingCountText(count)
}
