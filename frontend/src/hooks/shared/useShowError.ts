// Visar felet från servern. 401 = utloggad, då glöms användaren
import { useCallback } from 'react'
import { getErrorMessage, getErrorStatus } from '../../api/http.ts'
import { useAuth } from './useAuth.ts'

// Funktionen som sparar feltexten, till exempel setLoadError
type SetErrorMessage = (text: string) => void

// Ger funktionen showError, som flera hooks använder vid fel
export const useShowError = (setErrorMessage: SetErrorMessage) => {
  const auth = useAuth()
  const forgetUser = auth.forgetUser

  // Varför useCallback: samma funktion varje gång.
  // Annars körs useEffect som använder den om och om igen
  const showError = useCallback(
    (error: unknown) => {
      const status = getErrorStatus(error)
      if (status === 401) {
        forgetUser()
      }
      const message = getErrorMessage(error)
      setErrorMessage(message)
    },
    [forgetUser, setErrorMessage],
  )

  return showError
}
