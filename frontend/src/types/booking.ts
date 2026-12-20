// En bokning, samma som src/models/booking.ts. Tiderna är text

export type Booking = {
  id: number
  user_id: number
  room_id: number
  start_time: string
  end_time: string
}

// Det jag skickar. Inget user_id: createBooking tar det från token i cookien (SAL F2)
export type BookingInput = {
  room_id: number
  start_time: string
  end_time: string
}
