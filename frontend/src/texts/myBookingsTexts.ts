// Texterna på Mina bokningar
import { getCapacityText, getRoomTypeText } from './roomTexts.ts'
import type { Room } from '../types/room.ts'

export const myBookingsTitle = 'Mina bokningar'
export const myBookingsLead = 'Här ser du dina kommande och tidigare bokningar.'
export const adminHintText = 'Som admin ser du allas bokningar.'
export const mustLogInText = 'Du måste logga in för att se dina bokningar.'
export const logInText = 'Logga in'
export const checkingText = 'Laddar …'

// Flikarna och listan
export const bookingTabsLabel = 'Kommande eller tidigare'
export const bookingListLabel = 'Bokningar'
export const upcomingTabText = 'Kommande'
export const pastTabText = 'Tidigare'
export const upcomingOrderText = 'Närmast först'
export const pastOrderText = 'Senaste först'
export const loadingBookingsText = 'Hämtar bokningar…'
export const ongoingText = 'Pågår nu'
export const changeTimeButtonText = 'Ändra tid'
export const cancelButtonText = 'Avboka'

// Tomma listor
export const noUpcomingText = 'Du har inga bokningar än.'
export const noPastText = 'Här visas dina bokningar när de har passerat.'
export const bookRoomText = 'Boka ett rum'

// Fel när listan hämtas. Serverns text eller "Något gick fel"
export const loadErrorTitle = 'Dina bokningar kunde inte hämtas.'

// Avboka
export const cancelDialogText = 'Rummet blir ledigt för andra direkt.'
export const keepBookingText = 'Nej, behåll'
export const confirmCancelText = 'Ja, avboka'
export const cancelledTitle = 'Bokningen är avbokad. Rummet är nu ledigt för andra.'
export const cancelErrorTitle = 'Bokningen är inte avbokad.'

// Notisen när admin tar bort din bokning
export const removedNoticeText = 'Rummet går inte längre att boka. Välj gärna ett annat rum.'
export const closeNoticeText = 'Stäng notisen'

// Id:n som får fokus eller kopplar ihop flikar, panel och dialog
export const upcomingTabId = 'tab-upcoming'
export const pastTabId = 'tab-past'
export const bookingsPanelId = 'bookings-panel'
export const cancelAlertId = 'cancel-alert'
export const loadAlertId = 'bookings-alert'
export const cancelDialogId = 'cancel-dialog'

// Fliken med antal: "Kommande (3)". Medan listan laddas eller vid fel: bara "Kommande"
export const getTabLabel = (tabText: string, count: number, hasCount: boolean) => {
  if (hasCount) {
    return tabText + ' (' + count + ')'
  }
  return tabText
}

// "Konferensrum · upp till 8 personer". Rum som inte finns (än) = tom text
export const getBookingDetailText = (room: Room | undefined) => {
  if (room === undefined) {
    return ''
  }
  const typeText = getRoomTypeText(room.type)
  const capacityText = getCapacityText(room.capacity).toLowerCase()
  return typeText + ' · ' + capacityText
}

// Knappens namn för skärmläsaren: "Ändra tid för Holmen mån 16 nov, 09:00–11:00"
export const getChangeLabel = (roomName: string, timeText: string) => {
  return 'Ändra tid för ' + roomName + ' ' + timeText
}

// "Avboka Holmen mån 16 nov, 09:00–11:00"
export const getCancelLabel = (roomName: string, timeText: string) => {
  return 'Avboka ' + roomName + ' ' + timeText
}

// Frågan i dialogen: "Vill du avboka Holmen mån 16 nov, 09:00–11:00?"
export const getCancelQuestion = (roomName: string, timeText: string) => {
  return 'Vill du avboka ' + roomName + ' ' + timeText + '?'
}

// Texten i rutan efter avbokningen: "Holmen, mån 16 nov, 09:00–11:00."
export const getCancelledText = (roomName: string, timeText: string) => {
  return roomName + ', ' + timeText + '.'
}

// Notisens rubrik: "Din bokning i Holmen har tagits bort."
export const getRemovedNoticeTitle = (roomName: string) => {
  return 'Din bokning i ' + roomName + ' har tagits bort.'
}
