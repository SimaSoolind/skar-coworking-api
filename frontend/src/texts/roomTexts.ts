// Texter om rummen. Byggs från rummen i databasen (getRooms i src/controllers/room-controller.ts)
import type { Room } from '../types/room.ts'
import type { RoomTypeChoice } from '../types/room-filter.ts'

const numberWords = ['noll', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv']

// Ger talet som ord, till exempel 7 blir "sju". Tal över tolv blir siffror
export const getNumberWord = (number: number) => {
  return numberWords[number] ?? String(number)
}

// Det största rummet: hur många det rymmer
const getLargestCapacity = (rooms: Room[]) => {
  let largest = 0
  for (const room of rooms) {
    if (room.capacity > largest) {
      largest = room.capacity
    }
  }
  return largest
}

// Det minsta rummet: hur många det rymmer. Börjar med det första rummet
const getSmallestCapacity = (rooms: Room[]) => {
  let smallest = rooms[0].capacity
  for (const room of rooms) {
    if (room.capacity < smallest) {
      smallest = room.capacity
    }
  }
  return smallest
}

// Gör första bokstaven stor, till exempel "sju rum" blir "Sju rum"
const startWithCapital = (text: string) => {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Texten under rubriken på startsidan, till exempel "Sju rum mitt i det gröna …"
export const getHeroText = (rooms: Room[]) => {
  const ending = 'Se vad som är ledigt och boka på några sekunder.'
  if (rooms.length === 0) {
    return 'Rum mitt i det gröna – från tysta enmansplatser till stora konferensrum. ' + ending
  }
  const largest = getLargestCapacity(rooms)
  const roomWord = startWithCapital(getNumberWord(rooms.length))
  const largestWord = getNumberWord(largest)
  const middle = ' rum mitt i det gröna – från tysta enmansplatser till konferensrum för '
  return roomWord + middle + largestWord + '. ' + ending
}

// Texten under rubriken Rummen, till exempel "Tre konferensrum och fyra arbetsplatser. …"
export const getRoomsIntroText = (conferenceCount: number, workspaceCount: number) => {
  const ending = 'Alla rum visar lediga tider direkt.'
  if (conferenceCount === 0 && workspaceCount === 0) {
    return ending
  }
  const conferencePart = getNumberWord(conferenceCount) + ' konferensrum'
  let workspacePart = getNumberWord(workspaceCount) + ' arbetsplatser'
  if (workspaceCount === 1) {
    workspacePart = 'en arbetsplats'
  }
  return startWithCapital(conferencePart) + ' och ' + workspacePart + '. ' + ending
}

// Ger "4–12 personer" eller "1 person" från det minsta och största rummet i listan
export const getPeopleRangeText = (rooms: Room[]) => {
  if (rooms.length === 0) {
    return ''
  }
  const smallest = getSmallestCapacity(rooms)
  const largest = getLargestCapacity(rooms)
  if (largest === 1) {
    return '1 person'
  }
  if (smallest === largest) {
    return largest + ' personer'
  }
  return smallest + '–' + largest + ' personer'
}

// Ger rummets namn från dess id, till exempel 1 blir "Holmen"
export const findRoomName = (rooms: Room[], roomId: number) => {
  const matchingRoom = rooms.find((room) => room.id === roomId)
  if (matchingRoom === undefined) {
    return 'Rum ' + roomId
  }
  return matchingRoom.name
}

// Bildens adress: rummets id, till exempel 1 blir "/rooms/1.jpg"
export const getRoomImagePath = (roomId: number) => {
  return '/rooms/' + roomId + '.jpg'
}

// Rumstypen från databasen blir svensk text
export const getRoomTypeText = (type: Room['type']) => {
  if (type === 'conference') {
    return 'Konferensrum'
  }
  return 'Arbetsplats'
}

// Gör om antalet platser till text, till exempel "1 person" eller "Upp till 8 personer"
export const getCapacityText = (capacity: number) => {
  if (capacity === 1) {
    return '1 person'
  }
  return 'Upp till ' + capacity + ' personer'
}

// Texten bredvid rubriken Konferensrum, till exempel "3 rum"
export const getConferenceCountText = (count: number) => {
  return count + ' rum'
}

// Texten bredvid rubriken Arbetsplatser, till exempel "4 platser"
export const getWorkspaceCountText = (count: number) => {
  if (count === 1) {
    return '1 plats'
  }
  return count + ' platser'
}

// Ger texten över listan på sidan Rum, till exempel "Visar 3 konferensrum"
export const getResultText = (count: number, type: RoomTypeChoice) => {
  if (type === 'conference') {
    return 'Visar ' + count + ' konferensrum'
  }
  if (type === 'workspace' && count === 1) {
    return 'Visar 1 arbetsplats'
  }
  if (type === 'workspace') {
    return 'Visar ' + count + ' arbetsplatser'
  }
  return 'Visar ' + count + ' rum'
}
