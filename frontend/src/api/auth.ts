// Konto: varje funktion anropar en funktion i src/controllers/auth-controller.ts
import type { PublicUser } from '../types/public-user.ts'
import { getErrorStatus, sendRequest } from './http.ts'
import { toPublicUser } from './publicUser.ts'

// POST /register → register (201)
export const registerUser = async (username: string, password: string) => {
  const response = await sendRequest('/register', 'POST', { username: username, password: password })
  const newUser: PublicUser = await response.json()
  return toPublicUser(newUser)
}

// POST /login → login. Den sätter cookien
export const loginUser = async (username: string, password: string) => {
  const response = await sendRequest('/login', 'POST', { username: username, password: password })
  const loggedInUser: PublicUser = await response.json()
  return toPublicUser(loggedInUser)
}

// POST /logout → logout. Den tar bort cookien
export const logoutUser = async () => {
  await sendRequest('/logout', 'POST')
}

// GET /me → getMe. 401 eller 404 = ingen är inloggad
export const getCurrentUser = async () => {
  try {
    const response = await sendRequest('/me', 'GET')
    const currentUser: PublicUser = await response.json()
    return toPublicUser(currentUser)
  } catch (error) {
    const status = getErrorStatus(error)
    if (status === 401 || status === 404) {
      return null
    }
    throw error
  }
}
