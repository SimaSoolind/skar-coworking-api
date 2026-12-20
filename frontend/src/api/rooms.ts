// Rum: varje funktion anropar en funktion i src/controllers/room-controller.ts
import type { Room, RoomInput } from '../types/room.ts'
import { sendRequest } from './http.ts'

// GET /rooms → getRooms. Alla får se rummen, så ingen cookie behövs
export const getRooms = async () => {
  let response: Response
  try {
    response = await fetch('/api/rooms')
  } catch (error) {
    throw new Error('Något gick fel', { cause: error })
  }
  if (!response.ok) {
    throw new Error('Något gick fel')
  }
  const rooms: Room[] = await response.json()
  return rooms
}

// POST /rooms → createRoom. Bara Admin, annars 403
export const createRoom = async (newRoom: RoomInput) => {
  const response = await sendRequest('/rooms', 'POST', newRoom)
  const room: Room = await response.json()
  return room
}

// PUT /rooms/:id → updateRoom. Bara Admin, annars 403
export const updateRoom = async (roomId: number, changedRoom: RoomInput) => {
  const response = await sendRequest('/rooms/' + roomId, 'PUT', changedRoom)
  const room: Room = await response.json()
  return room
}

// DELETE /rooms/:id → deleteRoom. Svarar 204 utan innehåll
export const deleteRoom = async (roomId: number) => {
  await sendRequest('/rooms/' + roomId, 'DELETE')
}
