// Logiken för formuläret Lägg till rum och Ändra rum
import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { getErrorMessage, getErrorStatus } from '../../api/http.ts'
import { createRoom, updateRoom } from '../../api/rooms.ts'
import * as adminTexts from '../../texts/adminTexts.ts'
import { getErrorCountText } from '../../texts/commonTexts.ts'
import type { RoomFieldErrors, RoomFormData } from '../../types/admin.ts'
import type { Room, RoomInput } from '../../types/room.ts'
import { getButtonText } from '../../utils/account/accountValidation.ts'
import { focusElement } from '../../utils/shared/dialog.ts'
import {
  findRoomErrors,
  getBackendRoomErrors,
  getRoomSummaryLines,
  noRoomErrors,
} from '../../utils/admin/roomValidation.ts'
import { useAuth } from '../shared/useAuth.ts'
import { useErrorSummary } from '../shared/useErrorSummary.ts'

// Funktionen som körs när rummet är sparat: listan hämtas igen
type OnSaved = () => void

// Öppnar, kontrollerar, sparar och stänger formuläret
export const useRoomForm = (onSaved: OnSaved) => {
  const auth = useAuth()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [roomType, setRoomType] = useState('conference')
  const [capacity, setCapacity] = useState('')
  const [editingRoomId, setEditingRoomId] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<RoomFieldErrors>(noRoomErrors)
  const [isSending, setIsSending] = useState(false)
  const summary = useErrorSummary()

  // Felen visas vid fälten och i rutan överst, som får fokus
  const showFieldErrors = (newErrors: RoomFieldErrors) => {
    const lines = getRoomSummaryLines(newErrors)
    const title = getErrorCountText(lines.length)
    setFieldErrors(newErrors)
    summary.showSummary({ title, lines, detail: '', isAlert: false })
  }

  // null = Lägg till rum (tomt). Ett rum = Ändra rum (ifyllt)
  const openForm = (room: Room | null) => {
    if (room === null) {
      setName('')
      setRoomType('conference')
      setCapacity('')
      setEditingRoomId(0)
    } else {
      setName(room.name)
      setRoomType(room.type)
      setCapacity(String(room.capacity))
      setEditingRoomId(room.id)
    }
    setFieldErrors(noRoomErrors)
    summary.clearSummary()
    setIsFormOpen(true)
    focusElement(adminTexts.roomFormHeadingId)
  }

  // Stänger formuläret. Fokus går tillbaka till rubriken
  const closeForm = () => {
    setIsFormOpen(false)
    focusElement(adminTexts.adminHeadingId)
  }

  // Serverns fel. 400 = fel i ett fält, 409 = namnet finns redan, 401 = du är utloggad
  const showBackendError = (error: unknown) => {
    const status = getErrorStatus(error)
    const text = getErrorMessage(error)
    if (status === 401) {
      auth.forgetUser()
    }
    const isFieldError = status === 400 || status === 409
    if (isFieldError) {
      const backendErrors = getBackendRoomErrors(text)
      showFieldErrors(backendErrors)
      return
    }
    // Annat fel: en rubrik och serverns text. isAlert: true = skärmläsaren läser upp det direkt
    setFieldErrors(noRoomErrors)
    summary.showSummary({ title: adminTexts.saveRoomErrorTitle, lines: [], detail: text, isAlert: true })
  }

  // Kontrollerar först, sedan createRoom eller updateRoom i src/controllers/room-controller.ts
  const submitForm = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSending) {
      return
    }
    const newErrors = findRoomErrors(name, capacity)
    const hasErrors = newErrors.name !== '' || newErrors.capacity !== ''
    if (hasErrors) {
      showFieldErrors(newErrors)
      return
    }
    setIsSending(true)
    const roomInput: RoomInput = { name: name.trim(), capacity: Number(capacity), type: roomType }
    // id 0 = nytt rum. Annars ändras rummet med det id:t
    const isNewRoom = editingRoomId === 0
    try {
      if (isNewRoom) {
        await createRoom(roomInput)
      } else {
        await updateRoom(editingRoomId, roomInput)
      }
      setIsSending(false)
      closeForm()
      onSaved()
    } catch (error) {
      setIsSending(false)
      showBackendError(error)
    }
  }

  // Rubriken: "Lägg till rum" eller "Ändra rum"
  let title = adminTexts.addRoomText
  if (editingRoomId !== 0) {
    title = adminTexts.editRoomText
  }

  const isNameInvalid = fieldErrors.name !== ''
  const isCapacityInvalid = fieldErrors.capacity !== ''
  const buttonText = getButtonText(isSending, adminTexts.saveRoomText, adminTexts.savingRoomText)

  // Allt som formuläret behöver, i ett paket
  const form: RoomFormData = {
    title,
    name,
    roomType,
    capacity,
    nameError: fieldErrors.name,
    capacityError: fieldErrors.capacity,
    isNameInvalid,
    isCapacityInvalid,
    isSending,
    buttonText,
    summary,
    setName,
    setRoomType,
    setCapacity,
    submitForm,
    closeForm,
  }

  return {
    isFormOpen,
    form,
    openForm,
  }
}
