// Typer för Mina bokningar
import type { Booking } from './booking.ts'

// Flikarna: kommande (inklusive pågående) och tidigare
export type BookingTabName = 'upcoming' | 'past'

// Bokningarna delade i två listor. upcoming: närmast först. past: senaste först
export type SplitBookings = {
  upcoming: Booking[]
  past: Booking[]
}

// tabIndex 0 = vald flik, -1 = nås med piltangenterna
export type BookingTabItem = {
  id: string
  name: BookingTabName
  label: string
  isSelected: boolean
  tabIndex: number
}

// Ett bokningskort, färdigt att visa. Texterna byggs i useBookingsPage
export type BookingCardItem = {
  id: number
  roomId: number
  roomName: string
  timeText: string
  detailText: string
  isOngoing: boolean
  canChange: boolean
  changePath: string
  changeLabel: string
  cancelLabel: string
}

// Det som src/config/socket.ts skickar när en bokning tas bort
export type BookingDeletedEvent = {
  id: number
}
