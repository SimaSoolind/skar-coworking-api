// Hämtar rummen (getRooms i src/controllers/room-controller.ts)
import { useEffect, useState } from 'react'
import { getErrorMessage } from '../../api/http.ts'
import { getRooms } from '../../api/rooms.ts'
import type { Room } from '../../types/room.ts'

// Hämtar rummen en gång när sidan öppnas
export const useRooms = () => {
  const [rooms, setRooms] = useState<Room[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    // Rummen, eller serverns korta feltext
    const loadRooms = async () => {
      try {
        const roomList = await getRooms()
        setRooms(roomList)
      } catch (error) {
        const message = getErrorMessage(error)
        setErrorMessage(message)
      }
      setIsLoading(false)
    }
    loadRooms()
  }, [])

  return { rooms, isLoading, errorMessage }
}
