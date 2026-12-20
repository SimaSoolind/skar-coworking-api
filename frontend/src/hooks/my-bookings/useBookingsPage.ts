// Logiken för sidan Mina bokningar: listan, flikarna, Avboka och notiserna
import { useEffect, useState } from 'react'
import { getBookings } from '../../api/bookings.ts'
import { cancelAlertId } from '../../texts/myBookingsTexts.ts'
import type { Booking } from '../../types/booking.ts'
import { buildTabCards, getOrderText, getRemovedTitle, splitBookings } from '../../utils/my-bookings/bookingLists.ts'
import { useAuth } from '../shared/useAuth.ts'
import { useBookingNotices } from './useBookingNotices.ts'
import { useBookingTabs } from './useBookingTabs.ts'
import { useCancelBooking } from './useCancelBooking.ts'
import { useFocusRequest } from '../shared/useFocusRequest.ts'
import { useRooms } from '../shared/useRooms.ts'
import { useShowError } from '../shared/useShowError.ts'

// Hämtar dina bokningar (getBookings i src/controllers/booking-controller.ts).
// Hämtar igen vid en notis eller vid Försök igen
const useMyBookings = (isLoggedIn: boolean, reloadCount: number) => {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [tryCount, setTryCount] = useState(0)
  const showError = useShowError(setErrorMessage)

  useEffect(() => {
    // User får sina egna bokningar. Admin får alla
    const loadBookings = async () => {
      try {
        const bookingList = await getBookings()
        setBookings(bookingList)
        setErrorMessage('')
      } catch (error) {
        showError(error)
      }
      setIsLoading(false)
    }
    if (isLoggedIn) {
      loadBookings()
    }
  }, [isLoggedIn, reloadCount, tryCount, showError])

  // Knappen Försök igen
  const tryAgain = () => {
    setErrorMessage('')
    setIsLoading(true)
    setTryCount(tryCount + 1)
  }

  // Tar bort det avbokade kortet utan att hämta listan igen.
  // Varför (currentBookings) =>: listan kan ha ändrats medan servern svarade
  const forgetBooking = (bookingId: number) => {
    setBookings((currentBookings) => currentBookings.filter((booking) => booking.id !== bookingId))
  }

  const hasError = errorMessage !== ''
  return { bookings, isLoading, errorMessage, hasError, tryAgain, forgetBooking }
}

// Allt som sidan Mina bokningar visar
export const useBookingsPage = () => {
  const auth = useAuth()
  const notices = useBookingNotices(auth.isLoggedIn)
  const myBookings = useMyBookings(auth.isLoggedIn, notices.reloadCount)
  const roomsResult = useRooms()
  const requestFocus = useFocusRequest()

  // Bokningar som admin har tagit bort syns inte längre
  const isNotDeleted = (booking: Booking) => {
    const isDeleted = notices.deletedIds.includes(booking.id)
    return !isDeleted
  }
  const shownBookings = myBookings.bookings.filter(isNotDeleted)
  const now = new Date()
  const splitLists = splitBookings(shownBookings, now)
  const isLoaded = !myBookings.isLoading && !myBookings.hasError
  const tabs = useBookingTabs(splitLists.upcoming.length, splitLists.past.length, isLoaded)

  // Efter Avboka: fokus till fliken, eller till felrutan vid fel
  const moveFocusAfterCancel = (isCancelled: boolean) => {
    if (isCancelled) {
      requestFocus(tabs.selectedTabId)
    } else {
      requestFocus(cancelAlertId)
    }
  }
  const cancel = useCancelBooking(myBookings.forgetBooking, moveFocusAfterCancel)

  const cards = buildTabCards(splitLists, tabs.isPastTab, roomsResult.rooms, now)
  const removedNoticeTitle = getRemovedTitle(
    myBookings.bookings,
    notices.removedBookingId,
    cancel.cancelledBookingId,
    roomsResult.rooms,
  )

  const isNotLoggedIn = !auth.isChecking && !auth.isLoggedIn
  const isLoading = auth.isLoggedIn && myBookings.isLoading
  const hasNoCards = cards.length === 0
  const hasCards = isLoaded && !hasNoCards
  const isUpcomingEmpty = isLoaded && tabs.isUpcomingTab && hasNoCards
  const isPastEmpty = isLoaded && tabs.isPastTab && hasNoCards
  const orderText = getOrderText(tabs.isPastTab)
  const hasRemovedNotice = removedNoticeTitle !== ''
  const hasCancelledText = cancel.cancelledText !== ''
  const hasCancelError = cancel.errorText !== ''

  return {
    isChecking: auth.isChecking,
    isNotLoggedIn,
    isLoggedIn: auth.isLoggedIn,
    isAdmin: auth.isAdmin,
    isLoading,
    hasError: myBookings.hasError,
    errorMessage: myBookings.errorMessage,
    tryAgain: myBookings.tryAgain,
    tabs,
    orderText,
    cards,
    hasCards,
    isUpcomingEmpty,
    isPastEmpty,
    removedNoticeTitle,
    hasRemovedNotice,
    closeNotice: notices.closeNotice,
    cancel,
    hasCancelledText,
    hasCancelError,
  }
}
