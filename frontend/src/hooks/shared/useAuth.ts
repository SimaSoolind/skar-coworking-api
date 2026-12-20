// Vem som är inloggad, var som helst i appen
import { useContext } from 'react'
import { AuthContext } from '../../context/auth-context.ts'

// Hämtar inloggningen från AuthProvider. Felet syns bara om jag har glömt AuthProvider runt appen
export const useAuth = () => {
  const authState = useContext(AuthContext)
  if (authState === null) {
    throw new Error('useAuth måste användas inne i AuthProvider')
  }
  return authState
}
