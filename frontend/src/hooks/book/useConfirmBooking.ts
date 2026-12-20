// Steg 3 i bokningen: skickar bokningen
import { useState } from 'react'
import { createBooking, updateBooking } from '../../api/bookings.ts'
import { getErrorStatus } from '../../api/http.ts'
import * as bookingTexts from '../../texts/bookingTexts.ts'
import type { Booking, BookingInput } from '../../types/booking.ts'
import type { BookingChoice, ConfirmProblem } from '../../types/booking-flow.ts'
import type { Room } from '../../types/room.ts'
import { getBookingTimeText, toChoiceIsoTime } from '../../utils/shared/bookingFlowTime.ts'
import { useShowError } from '../shared/useShowError.ts'

// 401 = utloggad, 409 = rummet är redan bokat, annat = serverfel
const getProblem = (status: number): ConfirmProblem => {
  if (status === 401) {
    return 'loggedOut'
  }
  if (status === 409) {
    return 'conflict'
  }
  return 'serverError'
}

// Skickar bokningen och visar kvittot eller felet. rooms behövs för rummets namn i kvittot
export const useConfirmBooking = (rooms: Room[]) => {
  const [isSending, setIsSending] = useState(false)
  const [problem, setProblem] = useState<ConfirmProblem>('')
  const [problemText, setProblemText] = useState('')
  const [booking, setBooking] = useState<Booking | null>(null)
  const showError = useShowError(setProblemText)

  // Inget user_id: servern tar det från cookien (createBooking i src/controllers/booking-controller.ts)
  // changeBookingId 0 = POST (ny bokning). Annars PUT (updateBooking, ny tid)
  const sendBooking = async (roomId: number, choice: BookingChoice, changeBookingId: number) => {
    setIsSending(true)
    setProblem('')
    let isBooked = false
    // Inne i try, så att ett fel i tiden också visar "Något gick fel"
    try {
      const startTime = toChoiceIsoTime(choice.date, choice.startHour)
      const endTime = toChoiceIsoTime(choice.date, choice.endHour)
      const bookingInput: BookingInput = { room_id: roomId, start_time: startTime, end_time: endTime }
      const isChange = changeBookingId > 0
      let savedBooking: Booking
      if (isChange) {
        savedBooking = await updateBooking(changeBookingId, bookingInput)
      } else {
        savedBooking = await createBooking(bookingInput)
      }
      setBooking(savedBooking)
      isBooked = true
    } catch (error) {
      // 401 = utloggad. 403 och 409 visar serverns text
      const status = getErrorStatus(error)
      const newProblem = getProblem(status)
      setProblem(newProblem)
      showError(error)
    }
    setIsSending(false)
    return isBooked
  }

  // Tar bort felrutan
  const clearProblem = () => {
    setProblem('')
    setProblemText('')
  }

  // Boka ett till: glömmer kvittot
  const startOver = () => {
    setBooking(null)
    clearProblem()
  }

  // Kvittot byggs av serverns svar
  let receiptText = ''
  if (booking !== null) {
    const timeText = getBookingTimeText(booking.start_time, booking.end_time)
    receiptText = bookingTexts.getReceiptText(rooms, booking.room_id, timeText)
  }

  const hasProblem = problem !== ''
  const isLoggedOut = problem === 'loggedOut'
  const hasConflict = problem === 'conflict'
  const problemTitle = bookingTexts.getProblemTitle(problem)
  const confirmText = bookingTexts.getConfirmText(problem)

  return {
    isSending,
    hasProblem,
    isLoggedOut,
    hasConflict,
    problemTitle,
    problemText,
    confirmText,
    receiptText,
    sendBooking,
    clearProblem,
    startOver,
  }
}
