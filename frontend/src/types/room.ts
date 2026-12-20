// Ett rum, samma som src/models/room.ts

export type Room = {
  id: number
  name: string
  capacity: number
  type: 'workspace' | 'conference'
}

// Det admin skickar. zod i src/schemas/room-schemas.ts kollar att type är workspace eller conference
export type RoomInput = {
  name: string
  capacity: number
  type: string
}
