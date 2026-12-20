// Avboka: dialogen och DELETE (deleteBooking i src/controllers/booking-controller.ts)
import { useState } from 'react'
import { deleteBooking } from '../../api/bookings.ts'
import * as myBookingsTexts from '../../texts/myBookingsTexts.ts'
import type { BookingCardItem } from '../../types/my-bookings.ts'
import { hideDialog, showDialog } from '../../utils/shared/dialog.ts'
import { useShowError } from '../shared/useShowError.ts'

// Funktionen som tar bort kortet ur listan
type OnCancelled = (bookingId: number) => void
// Funktionen som flyttar fokus när det är klart
type OnDone = (isCancelled: boolean) => void

// Frågar först i dialogen, sedan avbokas bokningen
export const useCancelBooking = (onCancelled: OnCancelled, onDone: OnDone) => {
  const [chosenCard, setChosenCard] = useState<BookingCardItem | null>(null)
  // Min egen avbokning ska inte ge en notis
  const [cancelledBookingId, setCancelledBookingId] = useState(0)
  const [cancelledText, setCancelledText] = useState('')
  const [errorText, setErrorText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const showError = useShowError(setErrorText)

  // Öppnar dialogen "Vill du avboka?". Esc stänger den, och fokus stannar i den
  const openDialog = (card: BookingCardItem) => {
    setChosenCard(card)
    showDialog(myBookingsTexts.cancelDialogId)
  }

  // Nej: dialogen stängs
  const closeDialog = () => {
    hideDialog(myBookingsTexts.cancelDialogId)
  }

  // Ja: avbokar. Servern svarar 204. Är bokningen inte din: 403
  const confirmCancel = async () => {
    if (chosenCard === null) {
      return
    }
    if (isSending) {
      return
    }
    closeDialog()
    setIsSending(true)
    setCancelledText('')
    setErrorText('')
    setCancelledBookingId(chosenCard.id)
    let isCancelled = false
    try {
      await deleteBooking(chosenCard.id)
      onCancelled(chosenCard.id)
      const doneText = myBookingsTexts.getCancelledText(chosenCard.roomName, chosenCard.timeText)
      setCancelledText(doneText)
      isCancelled = true
    } catch (error) {
      showError(error)
    }
    setIsSending(false)
    onDone(isCancelled)
  }

  // Frågan i dialogen, till exempel "Vill du avboka Holmen mån 7 jan, 09:00–11:00?"
  let questionText = ''
  if (chosenCard !== null) {
    questionText = myBookingsTexts.getCancelQuestion(chosenCard.roomName, chosenCard.timeText)
  }

  return {
    questionText,
    cancelledBookingId,
    cancelledText,
    errorText,
    isSending,
    openDialog,
    closeDialog,
    confirmCancel,
  }
}
