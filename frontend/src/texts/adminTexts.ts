// Texterna på admin-sidorna
import type { Room } from '../types/room.ts'
import { getRoomTypeText } from './roomTexts.ts'

// Sidhuvudet för admin
export const adminBadgeText = 'Admin'
export const adminModeText = 'Adminläge'
export const adminNavLabel = 'Admin'
export const overviewLinkText = 'Översikt'
export const roomsLinkText = 'Rum'
export const usersLinkText = 'Användare'

// Översikt
export const overviewTitle = 'Översikt'
export const overviewLead = 'Beläggning och bokningar för alla rum.'
export const occupancyTitle = 'Dagens beläggning'
export const bookedTodayText = 'rum har bokningar i dag'
export const allBookingsTitle = 'Alla bokningar'
export const searchLabel = 'Sök på användarnamn'
export const roomFilterLabel = 'Rum'
export const allRoomsText = 'Alla rum'
export const dateFilterLabel = 'Datum'
export const loadingBookingsText = 'Hämtar bokningar…'
export const bookingTableCaption = 'Alla bokningar'
export const roomColumnText = 'Rum'
export const userColumnText = 'Användare'
export const timeColumnText = 'Tid'
export const actionColumnText = 'Åtgärd'
export const removeText = 'Ta bort'
export const noBookingsTodayText = 'Inga bokningar i dag.'
export const noBookingsText = 'Inga bokningar passar sökningen.'
export const overviewErrorTitle = 'Översikten kunde inte hämtas.'
export const removeBookingTitle = 'Ta bort bokningen?'
export const removeBookingText = 'Ta bort bokning'
export const removeBookingErrorTitle = 'Bokningen är inte borttagen.'

// Hantera rum
export const roomsTitle = 'Hantera rum'
export const addRoomText = 'Lägg till rum'
export const editRoomText = 'Ändra rum'
export const backToRoomsText = '← Alla rum'
export const changeText = 'Ändra'
export const roomNameLabel = 'Namn'
export const roomTypeLabel = 'Typ'
export const capacityLabel = 'Antal personer'
export const capacityHint = 'Minst 1.'
export const saveRoomText = 'Spara rum'
export const savingRoomText = 'Sparar rum…'
export const cancelText = 'Avbryt'
export const emptyRoomNameText = 'Fyll i rummets namn.'
export const capacityTooSmallText = 'Antal personer måste vara minst 1.'
export const saveRoomErrorTitle = 'Rummet är inte sparat.'
export const roomsErrorTitle = 'Rummen kunde inte hämtas.'
export const loadingRoomsText = 'Hämtar rummen…'
export const loadingUsersText = 'Hämtar användarna…'
export const removeRoomText = 'Ta bort rum'
export const removeRoomDialogText = 'Alla bokningar i rummet tas också bort.'
export const removeRoomErrorTitle = 'Rummet är inte borttaget.'

// Hantera användare
export const usersTitle = 'Hantera användare'
export const usernameColumnText = 'Användarnamn'
export const roleColumnText = 'Roll'
export const ownAccountText = '(du)'
export const removeAccountText = 'Ta bort konto'
export const cannotRemoveSelfText = 'Du kan inte ta bort ditt eget konto.'
export const removeAccountDialogText = 'Alla bokningar tas också bort.'
export const usersErrorTitle = 'Användarna kunde inte hämtas.'
export const removeAccountErrorTitle = 'Kontot är inte borttaget.'

// Ingen behörighet (403)
export const noAccessTitle = 'Ingen behörighet'
export const noAccessText = 'Den här sidan är bara för administratörer.'
export const toStartPageText = 'Till startsidan'

// Id:n som får fokus eller kopplar ihop dialogen
export const adminDialogId = 'admin-dialog'
export const adminAlertId = 'admin-alert'
export const adminHeadingId = 'admin-heading'
export const roomFormHeadingId = 'room-form-heading'
export const cannotRemoveSelfId = 'cannot-remove-self'
export const occupancyTitleId = 'occupancy-title'
export const allBookingsTitleId = 'all-bookings-title'

// "3 av 7"
export const getOccupancyCountText = (bookedCount: number, roomCount: number) => {
  return bookedCount + ' av ' + roomCount
}

// "rum är bokade just nu (09:30)"
export const getBookedNowText = (timeText: string) => {
  return 'rum är bokade just nu (' + timeText + ')'
}

// "5 bokningar · tidigast först", "1 bokning · tidigast först" eller "0 bokningar"
export const getBookingCountText = (count: number) => {
  if (count === 0) {
    return '0 bokningar'
  }
  if (count === 1) {
    return '1 bokning · tidigast först'
  }
  return count + ' bokningar · tidigast först'
}

// "Ta bort bokning: Holmen, kim.w, mån 16 nov, 09:00–11:00" (knappens namn för skärmläsare)
export const getRemoveBookingLabel = (roomName: string, username: string, timeText: string) => {
  return 'Ta bort bokning: ' + roomName + ', ' + username + ', ' + timeText
}

// "Rum: Holmen · Användare: kim.w · Tid: mån 16 nov, 09:00–11:00" (texten i dialogen)
export const getRemoveBookingDialogText = (roomName: string, username: string, timeText: string) => {
  return 'Rum: ' + roomName + ' · Användare: ' + username + ' · Tid: ' + timeText
}

// "7 rum."
export const getRoomCountText = (count: number) => {
  return count + ' rum.'
}

// "Konferensrum · 8 personer" eller "Arbetsplats · 1 person"
export const getRoomDetailText = (room: Room) => {
  const typeText = getRoomTypeText(room.type)
  if (room.capacity === 1) {
    return typeText + ' · 1 person'
  }
  return typeText + ' · ' + room.capacity + ' personer'
}

// "Ändra Holmen" (knappens namn innehåller rummet)
export const getChangeRoomLabel = (roomName: string) => {
  return 'Ändra ' + roomName
}

// "Ta bort Holmen" (knappens namn innehåller rummet)
export const getRemoveRoomLabel = (roomName: string) => {
  return 'Ta bort ' + roomName
}

// "Vill du ta bort Holmen?"
export const getRemoveRoomQuestion = (roomName: string) => {
  return 'Vill du ta bort ' + roomName + '?'
}

// "5 konton. Här visas bara användarnamn och roll."
export const getUserCountText = (count: number) => {
  let accountWord = 'konton'
  if (count === 1) {
    accountWord = 'konto'
  }
  return count + ' ' + accountWord + '. Här visas bara användarnamn och roll.'
}

// "Vill du ta bort kontot sima?"
export const getRemoveAccountQuestion = (username: string) => {
  return 'Vill du ta bort kontot ' + username + '?'
}

// "Ta bort konto sima" (knappens namn för skärmläsare)
export const getRemoveAccountLabel = (username: string) => {
  return 'Ta bort konto ' + username
}

// Rollen (User eller Admin) blir svensk text
export const getRoleText = (role: 'User' | 'Admin') => {
  if (role === 'Admin') {
    return 'Admin'
  }
  return 'Användare'
}

// Ikonen i Rollmärket: sköld för Admin, person för Användare
export const getRoleIcon = (role: 'User' | 'Admin') => {
  if (role === 'Admin') {
    return '/icons/shield.svg'
  }
  return '/icons/person.svg'
}
