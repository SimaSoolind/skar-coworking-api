// Vem är inloggad? Användaren sparas bara i minnet, inte i webbläsaren
import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { getCurrentUser } from '../api/auth.ts'
import type { PublicUser } from '../types/public-user.ts'
import { AuthContext } from './auth-context.ts'

type AuthProviderProps = {
  children: ReactNode
}

// När appen startar anropar jag GET /me en gång. Svaret delas med alla sidor
export const AuthProvider = (props: AuthProviderProps) => {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // GET /me svarar getMe i auth-controller.ts. Ger den 401 är ingen inloggad
    const checkUser = async () => {
      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch (error) {
        // Servern svarar inte eller ger 500: då räknas ingen som inloggad
        console.error(error)
        setUser(null)
      }
      setIsChecking(false)
    }
    checkUser()
  }, [])

  // Vid utloggning glömmer jag användaren. useCallback: samma funktion varje gång sidan ritas om
  const forgetUser = useCallback(() => {
    setUser(null)
  }, [])

  const isLoggedIn = user !== null
  // Bara för att visa rätt knappar. Backend kollar rollen igen (admin-middleware.ts)
  const isAdmin = user?.role === 'Admin'

  const authState = {
    user,
    isLoggedIn,
    isAdmin,
    isChecking,
    saveUser: setUser,
    forgetUser,
  }

  return <AuthContext.Provider value={authState}>{props.children}</AuthContext.Provider>
}
