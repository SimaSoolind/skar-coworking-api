// Filtret på sidan Rum: typ och antal personer
import { useState } from 'react'
import { getConferenceCountText, getResultText, getWorkspaceCountText } from '../../texts/roomTexts.ts'
import type { Room } from '../../types/room.ts'
import type { RoomTypeChoice } from '../../types/room-filter.ts'

// Ger rummen som har rätt typ och plats för så många personer. people 0 = alla storlekar
export const filterRooms = (rooms: Room[], type: RoomTypeChoice, people: number): Room[] => {
  const matchingRooms: Room[] = []
  for (const room of rooms) {
    const hasRightType = type === 'all' || room.type === type
    const hasRoomForEveryone = room.capacity >= people
    if (hasRightType && hasRoomForEveryone) {
      matchingRooms.push(room)
    }
  }
  return matchingRooms
}

// Håller reda på valen i filtret och ger de rum som syns
export const useRoomFilter = (rooms: Room[]) => {
  const [type, setType] = useState<RoomTypeChoice>('all')
  const [people, setPeople] = useState(0)
  const [isMoreFiltersOpen, setIsMoreFiltersOpen] = useState(false)

  const shownRooms = filterRooms(rooms, type, people)
  const conferenceRooms = shownRooms.filter((room) => room.type === 'conference')
  const workspaces = shownRooms.filter((room) => room.type === 'workspace')
  const hasRooms = rooms.length > 0

  // Ingen text och inget tomt läge medan rummen laddas eller om hämtningen gick fel
  let resultText = ''
  if (hasRooms) {
    resultText = getResultText(shownRooms.length, type)
  }

  // Värdet kommer som text från knappen. Okänd text blir 'all'
  const chooseType = (newType: string) => {
    const isKnownType = newType === 'workspace' || newType === 'conference'
    if (isKnownType) {
      setType(newType)
    } else {
      setType('all')
    }
  }

  // Värdet kommer som text, till exempel "4"
  const choosePeople = (newPeople: string) => {
    const peopleNumber = Number(newPeople)
    setPeople(peopleNumber)
  }

  // Sant för knappen som är vald, så att den kan visas som vald
  const isTypeChosen = (optionType: RoomTypeChoice) => {
    return type === optionType
  }

  // Samma sak för antal personer
  const isPeopleChosen = (optionPeople: number) => {
    return people === optionPeople
  }

  // Knappen Rensa filter: alla rum igen
  const resetFilters = () => {
    setType('all')
    setPeople(0)
  }

  // Antal personer döljs på mobil tills du klickar på Fler filter
  const toggleMoreFilters = () => {
    setIsMoreFiltersOpen(!isMoreFiltersOpen)
  }

  // Inga rum passar filtret
  const isEmpty = hasRooms && shownRooms.length === 0
  const hasConferenceRooms = conferenceRooms.length > 0
  const hasWorkspaces = workspaces.length > 0
  const conferenceCountText = getConferenceCountText(conferenceRooms.length)
  const workspaceCountText = getWorkspaceCountText(workspaces.length)

  return {
    type,
    people,
    isMoreFiltersOpen,
    conferenceRooms,
    workspaces,
    hasConferenceRooms,
    hasWorkspaces,
    isEmpty,
    resultText,
    conferenceCountText,
    workspaceCountText,
    chooseType,
    isTypeChosen,
    isPeopleChosen,
    choosePeople,
    resetFilters,
    toggleMoreFilters,
  }
}
