// Notiser direkt från servern (socket.io i src/config/socket.ts)
import { useEffect, useState } from 'react'
import { connectSocket } from '../../api/socket.ts'
import type { BookingDeletedEvent } from '../../types/my-bookings.ts'

// Lyssnar på ändrade bokningar. Ansluter bara när du är inloggad
export const useBookingNotices = (isLoggedIn: boolean) => {
  const [deletedIds, setDeletedIds] = useState<number[]>([])
  // 0 = ingen notis visas
  const [removedBookingId, setRemovedBookingId] = useState(0)
  // Ökar med 1, då hämtas listan igen
  const [reloadCount, setReloadCount] = useState(0)

  // Ansluter när du loggar in. Anslutningen stängs när du loggar ut eller lämnar sidan
  useEffect(() => {
    if (!isLoggedIn) {
      return
    }
    const socket = connectSocket()

    // Skickas av deleteBooking i src/controllers/booking-controller.ts
    const forgetDeletedBooking = (event: BookingDeletedEvent) => {
      // Data från servern kan vara fel. Bara ett riktigt heltal räknas som id
      const isIdOk = Number.isSafeInteger(event.id)
      if (!isIdOk) {
        return
      }
      // Varför (currentIds) =>: funktionen skapas bara en gång.
      // Därför frågar den React efter den senaste listan i stället för att använda en gammal
      setDeletedIds((currentIds) => currentIds.concat(event.id))
      setRemovedBookingId(event.id)
    }

    // Skickas av createBooking och updateBooking i src/controllers/booking-controller.ts
    const reloadBookings = () => {
      // Samma skäl: frågar efter det senaste värdet
      setReloadCount((currentCount) => currentCount + 1)
    }

    // Tom med flit: sidan fungerar utan anslutning, och du ser inget fel
    const ignoreConnectError = () => {}

    socket.on('booking-deleted', forgetDeletedBooking)
    socket.on('booking-created', reloadBookings)
    socket.on('booking-updated', reloadBookings)
    socket.on('connect_error', ignoreConnectError)

    // Körs när du loggar ut eller lämnar sidan
    const disconnectSocket = () => {
      socket.disconnect()
    }
    return disconnectSocket
  }, [isLoggedIn])

  // Krysset på notisen
  const closeNotice = () => {
    setRemovedBookingId(0)
  }

  return { deletedIds, removedBookingId, reloadCount, closeNotice }
}
