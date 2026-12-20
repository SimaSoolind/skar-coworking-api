// Sparar bara id, username och role. Som SELECT id, username, role i src/controllers/user-controller.ts
import type { PublicUser } from '../types/public-user.ts'

// Skickar servern fler fält, följer de inte med hit
export const toPublicUser = (user: PublicUser) => {
  const publicUser: PublicUser = {
    id: user.id,
    username: user.username,
    role: user.role,
  }
  return publicUser
}
