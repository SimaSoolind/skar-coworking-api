// Användare, bara för Admin: varje funktion anropar en funktion i src/controllers/user-controller.ts
import type { PublicUser } from '../types/public-user.ts'
import { sendRequest } from './http.ts'
import { toPublicUser } from './publicUser.ts'

// GET /users → getUsers. Varje användare får bara id, username och role
export const getUsers = async () => {
  const response = await sendRequest('/users', 'GET')
  const users: PublicUser[] = await response.json()
  const publicUsers = users.map(toPublicUser)
  return publicUsers
}

// DELETE /users/:id → deleteUser. Svarar 204, eller 403 om Admin försöker ta bort sig själv
export const deleteUser = async (userId: number) => {
  await sendRequest('/users/' + userId, 'DELETE')
}
