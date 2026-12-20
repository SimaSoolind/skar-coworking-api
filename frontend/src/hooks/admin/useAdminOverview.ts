// Logiken för Admin – översikt: beläggningen, sökningen och alla bokningar
import { useEffect, useState } from 'react'
import { deleteBooking, getAdminBookings } from '../../api/bookings.ts'
import { getRooms } from '../../api/rooms.ts'
import * as adminTexts from '../../texts/adminTexts.ts'
import type { AdminBooking, AdminBookingItem } from '../../types/admin.ts'
import type { Room } from '../../types/room.ts'
import * as adminBookings from '../../utils/admin/adminBookings.ts'
import { toDateText } from '../../utils/shared/bookingFlowTime.ts'
import { useConfirmRemove } from './useConfirmRemove.ts'
import { useReload } from './useReload.ts'
import { useShowError } from '../shared/useShowError.ts'

// Hämtar rum och bokningar när sidan öppnas, och vid Försök igen
export const useAdminOverview = () => {
  const [rooms, setRooms] = useState<Room[]>([])
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [searchText, setSearchText] = useState('')
  const [roomFilter, setRoomFilter] = useState('0')
  // Dagens datum är förvalt
  const today = toDateText(new Date())
  const [date, setDate] = useState(today)
  const showLoadError = useShowError(setLoadError)
  const loader = useReload()

  useEffect(() => {
    const loadOverview = async () => {
      setIsLoading(true)
      setLoadError('')
      // getRooms i room-controller.ts och getBookings i booking-controller.ts
      try {
        const roomList = await getRooms()
        const bookingList = await getAdminBookings()
        setRooms(roomList)
        setBookings(bookingList)
      } catch (error) {
        showLoadError(error)
      }
      setIsLoading(false)
    }
    loadOverview()
  }, [loader.loadCount, showLoadError])

  // Tar bort bokningen ur listan när servern har svarat
  const removeFromList = (bookingId: number) => {
    const bookingsLeft = bookings.filter((booking) => booking.id !== bookingId)
    setBookings(bookingsLeft)
  }

  const remover = useConfirmRemove(deleteBooking, removeFromList)

  // Frågar först i dialogen
  const askRemove = (item: AdminBookingItem) => {
    remover.askRemove(item.id, item.dialogText)
  }

  const now = new Date()
  // Valet i rumslistan är text, till exempel "3". "0" = alla rum
  const roomId = Number(roomFilter)
  const items = adminBookings.buildAdminBookingItems(bookings, rooms, searchText, roomId, date)
  const isEmpty = !isLoading && items.length === 0
  const hasLoadError = loadError !== ''
  const emptyText = adminBookings.getEmptyText(searchText, roomId, date, now)
  const statusText = adminBookings.getListStatusText(isLoading, items.length)
  const occupancyNow = adminBookings.getOccupancyNow(bookings, rooms, now)
  const occupancyToday = adminBookings.getOccupancyToday(bookings, rooms, now)
  const clockText = adminBookings.getClockText(now)
  const bookedNowText = adminTexts.getBookedNowText(clockText)

  return {
    rooms,
    items,
    isLoading,
    loadError,
    hasLoadError,
    isEmpty,
    emptyText,
    statusText,
    occupancyNow,
    occupancyToday,
    bookedNowText,
    searchText,
    roomFilter,
    date,
    setSearchText,
    setRoomFilter,
    setDate,
    reload: loader.reload,
    remover,
    askRemove,
  }
}
