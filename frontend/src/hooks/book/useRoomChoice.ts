// Steg 2 i bokningen: välj rum
import { useState } from 'react'
import * as bookingTexts from '../../texts/bookingTexts.ts'
import { useRoomFilter } from '../shared/useRoomFilter.ts'
import { useRooms } from '../shared/useRooms.ts'

// Rummen, filtret och rummet du har valt. savedRoomId kommer från adressen. 0 = inget rum
export const useRoomChoice = (savedRoomId: number, choiceText: string) => {
  const roomsResult = useRooms()
  const filter = useRoomFilter(roomsResult.rooms)
  const [roomId, setRoomId] = useState(savedRoomId)

  // undefined = inget rum är valt
  const chosenRoom = roomsResult.rooms.find((room) => room.id === roomId)

  // Konferensrummen först, sedan arbetsplatserna
  const shownRooms = filter.conferenceRooms.concat(filter.workspaces)

  // Texterna om rummet du har valt. Inget rum: tomma texter
  let summaryText = ''
  let roomDetailText = ''
  if (chosenRoom !== undefined) {
    summaryText = bookingTexts.getSummaryText(chosenRoom, choiceText)
    roomDetailText = bookingTexts.getRoomDetailText(chosenRoom)
  }

  // Boka ett till: glömmer rummet och filtret
  const startOver = () => {
    setRoomId(0)
    filter.resetFilters()
  }

  const roomsTitle = bookingTexts.getRoomsTitle(choiceText)
  const hasShownRooms = shownRooms.length > 0

  return {
    rooms: roomsResult.rooms,
    isLoading: roomsResult.isLoading,
    errorMessage: roomsResult.errorMessage,
    roomsTitle,
    roomId,
    chosenRoom,
    summaryText,
    roomDetailText,
    shownRooms,
    hasShownRooms,
    resultText: filter.resultText,
    isEmpty: filter.isEmpty,
    isTypeChosen: filter.isTypeChosen,
    chooseType: filter.chooseType,
    resetFilters: filter.resetFilters,
    chooseRoomId: setRoomId,
    startOver,
  }
}
