// Vem är inloggad. Som res.locals.user i auth-middleware.ts
import { createContext } from 'react'
import type { PublicUser } from '../types/public-user.ts'

export type AuthState = {
  user: PublicUser | null
  isLoggedIn: boolean
  isAdmin: boolean
  isChecking: boolean
  saveUser: (user: PublicUser) => void
  forgetUser: () => void
}

export const AuthContext = createContext<AuthState | null>(null)
