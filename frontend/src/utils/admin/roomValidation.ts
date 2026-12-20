// Kontroller för rumsformuläret på adminsidan.
// Servern kontrollerar igen i createRoom och updateRoom (src/controllers/room-controller.ts)
import * as adminTexts from '../../texts/adminTexts.ts'
import type { SummaryLine } from '../../types/account-form.ts'
import type { RoomFieldErrors } from '../../types/admin.ts'

// Inga fel: båda fälten har tom feltext
export const noRoomErrors: RoomFieldErrors = { name: '', capacity: '' }

// id på fälten, så att en rad i felrutan kan hoppa till rätt fält
export const roomNameId = 'room-name'
export const roomTypeId = 'room-type'
export const roomCapacityId = 'room-capacity'

// Fel vid fältet om namnet är tomt, eller om antal personer inte är ett heltal från 1 och uppåt
export const findRoomErrors = (name: string, capacity: string): RoomFieldErrors => {
  const fieldErrors: RoomFieldErrors = { name: '', capacity: '' }
  if (name.trim() === '') {
    fieldErrors.name = adminTexts.emptyRoomNameText
  }
  const capacityNumber = Number(capacity)
  const isWholeNumber = Number.isInteger(capacityNumber)
  const isCapacityOk = capacity !== '' && isWholeNumber && capacityNumber >= 1
  if (!isCapacityOk) {
    fieldErrors.capacity = adminTexts.capacityTooSmallText
  }
  return fieldErrors
}

// Serverns fel (400 eller 409) visas vid rätt fält. Står "kapacitet" i texten: antal personer. Annars: namnet
export const getBackendRoomErrors = (backendText: string): RoomFieldErrors => {
  const isAboutCapacity = backendText.toLowerCase().includes('kapacitet')
  if (isAboutCapacity) {
    return { name: '', capacity: backendText }
  }
  return { name: backendText, capacity: '' }
}

// En rad per fel i felrutan överst, i samma ordning som fälten
export const getRoomSummaryLines = (fieldErrors: RoomFieldErrors): SummaryLine[] => {
  const lines: SummaryLine[] = []
  if (fieldErrors.name !== '') {
    lines.push({ fieldId: roomNameId, text: fieldErrors.name })
  }
  if (fieldErrors.capacity !== '') {
    lines.push({ fieldId: roomCapacityId, text: fieldErrors.capacity })
  }
  return lines
}
