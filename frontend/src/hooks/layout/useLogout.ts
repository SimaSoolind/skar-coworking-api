// Knappen Logga ut
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { logoutUser } from '../../api/auth.ts'
import { getErrorMessage } from '../../api/http.ts'
import { useAuth } from '../shared/useAuth.ts'

// Loggar ut och går till startsidan. Servern tar bort cookien i logout (src/controllers/auth-controller.ts)
export const useLogout = () => {
  const auth = useAuth()
  const navigate = useNavigate()
  const [errorMessage, setErrorMessage] = useState('')

  // Blir det fel finns cookien kvar, så användaren är fortfarande inloggad
  const logOut = async () => {
    setErrorMessage('')
    try {
      await logoutUser()
      auth.forgetUser()
      navigate('/')
    } catch (error) {
      const message = getErrorMessage(error)
      setErrorMessage(message)
    }
  }

  return { logOut, errorMessage }
}
