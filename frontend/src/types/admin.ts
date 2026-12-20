// Typer för admin-sidorna
import type { SubmitEvent } from 'react'
import type { ErrorSummaryState } from './account-form.ts'
import type { Booking } from './booking.ts'
import type { PublicUser } from './public-user.ts'

// En bokning som Admin får från GET /bookings: samma fält som Booking och dessutom username
export type AdminBooking = Booking & {
  username: string
}

// En rad i Alla bokningar. id kommer från servern, aldrig från adressen
export type AdminBookingItem = {
  id: number
  roomId: number
  roomName: string
  username: string
  timeText: string
  removeLabel: string
  dialogText: string
}

// Dagens beläggning: hur många rum som är bokade och en stapel per rum (sant = bokat)
export type Occupancy = {
  countText: string
  bars: boolean[]
}

// En rad i listan Hantera användare. isOwnAccount = den inloggade adminen själv
export type AdminUserItem = PublicUser & {
  roleText: string
  roleIcon: string
  isOwnAccount: boolean
  removeLabel: string
}

// Felen vid fälten i rumsformuläret. Tom text = inget fel
export type RoomFieldErrors = {
  name: string
  capacity: string
}

// Det som rumsformuläret (RoomForm) visar och anropar. Kommer från useRoomForm
export type RoomFormData = {
  title: string
  name: string
  roomType: string
  capacity: string
  nameError: string
  capacityError: string
  isNameInvalid: boolean
  isCapacityInvalid: boolean
  isSending: boolean
  buttonText: string
  summary: ErrorSummaryState
  setName: (name: string) => void
  setRoomType: (roomType: string) => void
  setCapacity: (capacity: string) => void
  submitForm: (event: SubmitEvent<HTMLFormElement>) => void
  closeForm: () => void
}
