// Siffrorna på startsidan. Räknas från rummen (getRooms i src/controllers/room-controller.ts)
import {
  getConferenceCountText,
  getHeroText,
  getPeopleRangeText,
  getRoomsIntroText,
  getWorkspaceCountText,
} from '../../texts/roomTexts.ts'
import { useRooms } from '../shared/useRooms.ts'

// Ett löfte, inte data: servern stoppar varje krock med 409
const doubleBookingCount = 0

// Räknar alla rum, arbetsplatser, mötesrum och rumstyper och bygger texterna
export const useRoomNumbers = () => {
  const roomsResult = useRooms()
  const workspaces = roomsResult.rooms.filter((room) => room.type === 'workspace')
  const conferenceRooms = roomsResult.rooms.filter((room) => room.type === 'conference')
  // Siffrorna visas bara när rummen har kommit utan fel
  const hasNumbers = !roomsResult.isLoading && roomsResult.errorMessage === ''

  // Hur många sorters rum som finns: 0, 1 eller 2
  let typeCount = 0
  if (workspaces.length > 0) {
    typeCount = typeCount + 1
  }
  if (conferenceRooms.length > 0) {
    typeCount = typeCount + 1
  }

  const conferenceCountText = getConferenceCountText(conferenceRooms.length)
  const workspaceCountText = getWorkspaceCountText(workspaces.length)
  const heroText = getHeroText(roomsResult.rooms)
  const roomsIntroText = getRoomsIntroText(conferenceRooms.length, workspaces.length)
  // Till exempel "3 rum · 4–8 personer". Ingen text innan rummen har kommit
  let conferenceSummary = ''
  if (conferenceRooms.length > 0) {
    const peopleText = getPeopleRangeText(conferenceRooms)
    conferenceSummary = conferenceCountText + ' · ' + peopleText
  }
  let workspaceSummary = ''
  if (workspaces.length > 0) {
    const peopleText = getPeopleRangeText(workspaces)
    workspaceSummary = workspaceCountText + ' · ' + peopleText
  }

  return {
    roomCount: roomsResult.rooms.length,
    workspaceCount: workspaces.length,
    conferenceCount: conferenceRooms.length,
    typeCount,
    doubleBookingCount,
    workspaces,
    conferenceRooms,
    conferenceCountText,
    workspaceCountText,
    conferenceSummary,
    workspaceSummary,
    heroText,
    roomsIntroText,
    hasNumbers,
    isLoading: roomsResult.isLoading,
    errorMessage: roomsResult.errorMessage,
  }
}
