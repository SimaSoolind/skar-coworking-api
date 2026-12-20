// Logiken för Admin – rum: listan, formuläret och Ta bort
import { useEffect, useState } from 'react'
import { deleteRoom, getRooms } from '../../api/rooms.ts'
import * as adminTexts from '../../texts/adminTexts.ts'
import type { Room } from '../../types/room.ts'
import { useConfirmRemove } from './useConfirmRemove.ts'
import { useReload } from './useReload.ts'
import { useRoomForm } from './useRoomForm.ts'
import { useShowError } from '../shared/useShowError.ts'

// Hämtar rummen när sidan öppnas (getRooms i src/controllers/room-controller.ts)
export const useAdminRooms = () => {
  const [rooms, setRooms] = useState<Room[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const showLoadError = useShowError(setLoadError)
  const loader = useReload()
  const roomForm = useRoomForm(loader.reload)

  useEffect(() => {
    const loadRooms = async () => {
      setLoadError('')
      try {
        const roomList = await getRooms()
        setRooms(roomList)
      } catch (error) {
        showLoadError(error)
      }
      setIsLoading(false)
    }
    loadRooms()
  }, [loader.loadCount, showLoadError])

  // Tar bort rummet ur listan när servern har svarat
  const removeFromList = (roomId: number) => {
    const roomsLeft = rooms.filter((room) => room.id !== roomId)
    setRooms(roomsLeft)
  }

  const remover = useConfirmRemove(deleteRoom, removeFromList)

  // Frågar först i dialogen, till exempel "Ta bort Holmen?"
  const askRemove = (room: Room) => {
    const question = adminTexts.getRemoveRoomQuestion(room.name)
    remover.askRemove(room.id, question)
  }

  // Lägg till rum (tomt formulär) eller Ändra (ifyllt)
  const openForm = (room: Room | null) => {
    remover.clearRemoveError()
    roomForm.openForm(room)
  }

  // Knappen Lägg till rum
  const openAddForm = () => {
    openForm(null)
  }

  // "Hämtar rum…" medan listan laddar, sedan till exempel "7 rum"
  let countText = adminTexts.loadingRoomsText
  if (!isLoading) {
    countText = adminTexts.getRoomCountText(rooms.length)
  }

  const hasLoadError = loadError !== ''
  const hasRooms = rooms.length > 0
  // Listan döljs medan formuläret är öppet
  const isListShown = !roomForm.isFormOpen

  return {
    rooms,
    countText,
    loadError,
    hasLoadError,
    hasRooms,
    isFormOpen: roomForm.isFormOpen,
    isListShown,
    form: roomForm.form,
    reload: loader.reload,
    openAddForm,
    openEditForm: openForm,
    remover,
    askRemove,
  }
}
