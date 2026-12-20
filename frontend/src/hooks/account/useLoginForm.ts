// Logiken för Logga in
import { useEffect, useState } from 'react'
import type { SubmitEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { loginUser } from '../../api/auth.ts'
import { getErrorMessage, getErrorStatus } from '../../api/http.ts'
import {
  backToBookingText,
  goBackToBookingText,
  goToBookingsText,
  loggedInText,
  loginButtonText,
  loginFailedTitle,
  loginSendingText,
  tooManyAttemptsDetail,
} from '../../texts/accountTexts.ts'
import type { FieldErrors } from '../../types/account-form.ts'
import {
  findEmptyFields,
  getBackendFieldErrors,
  getButtonText,
  getFieldErrorSummary,
  getFieldStatus,
  hasFieldErrors,
  noFieldErrors,
} from '../../utils/account/accountValidation.ts'
import { getReturnPath } from '../../utils/account/returnPath.ts'
import { useAuth } from '../shared/useAuth.ts'
import { useErrorSummary } from '../shared/useErrorSummary.ts'
import { usePasswordVisibility } from './usePasswordVisibility.ts'

// För många försök (429): knappen är låst i 30 sekunder. Servern säger inte hur länge
const blockedTime = 30000
// 1,5 sekunder att läsa "Du är inloggad" innan sidan byts
const redirectDelay = 1500

// Kontrollerar tomma fält, loggar in och skickar dig vidare.
// Servern: login i src/controllers/auth-controller.ts
export const useLoginForm = () => {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const summary = useErrorSummary()
  const passwordVisibility = usePasswordVisibility()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>(noFieldErrors)
  const [isSending, setIsSending] = useState(false)
  const [isBlocked, setIsBlocked] = useState(false)
  const [isDone, setIsDone] = useState(false)

  // Kom du från bokningen (?return=/book?...) går du tillbaka dit med samma val
  const searchParams = new URLSearchParams(location.search)
  const returnValue = searchParams.get('return')
  const returnPath = getReturnPath(returnValue)

  // Rutan "Du är inloggad" säger vart du skickas
  let doneText = loggedInText
  let doneLinkText = goToBookingsText
  const isBackToBooking = returnPath !== '/bookings'
  if (isBackToBooking) {
    doneText = backToBookingText
    doneLinkText = goBackToBookingText
  }

  // När du är inloggad: byt sida efter en kort stund
  useEffect(() => {
    if (!isDone) {
      return
    }
    const goToNextPage = () => {
      navigate(returnPath)
    }
    const timer = setTimeout(goToNextPage, redirectDelay)

    const stopTimer = () => {
      clearTimeout(timer)
    }
    return stopTimer
  }, [isDone, navigate, returnPath])

  // När knappen är låst: lås upp den efter 30 sekunder
  useEffect(() => {
    if (!isBlocked) {
      return
    }
    const unlockButton = () => {
      setIsBlocked(false)
    }
    const timer = setTimeout(unlockButton, blockedTime)

    const stopTimer = () => {
      clearTimeout(timer)
    }
    return stopTimer
  }, [isBlocked])

  // Felrutan beror på statuskoden från servern
  const showLoginError = (error: unknown) => {
    const status = getErrorStatus(error)
    const backendText = getErrorMessage(error)
    // 429 = för många försök. isAlert: true gör att skärmläsaren läser upp det direkt
    if (status === 429) {
      setIsBlocked(true)
      summary.showSummary({ title: backendText, lines: [], detail: tooManyAttemptsDetail, isAlert: true })
      return
    }
    // 400 = något fält är fel
    if (status === 400) {
      const backendErrors = getBackendFieldErrors(backendText)
      setFieldErrors(backendErrors)
      const errorSummary = getFieldErrorSummary(backendErrors)
      summary.showSummary(errorSummary)
      return
    }
    // 401 = fel namn eller lösenord. Samma text för båda, så att ingen kan ta reda på om namnet finns
    if (status === 401) {
      setPassword('')
      const lines = [{ fieldId: 'username', text: backendText }]
      summary.showSummary({ title: loginFailedTitle, lines, detail: '', isAlert: false })
      return
    }
    // Annat fel, till exempel 500: en rubrik och serverns text
    summary.showSummary({ title: loginFailedTitle, lines: [], detail: backendText, isAlert: false })
  }

  // Skickar formuläret. Två klick i rad skickar bara en gång
  const submitForm = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const canSend = !isSending && !isBlocked
    if (!canSend) {
      return
    }
    const emptyFields = findEmptyFields(username, password)
    setFieldErrors(emptyFields)
    const hasEmptyField = hasFieldErrors(emptyFields)
    if (hasEmptyField) {
      const errorSummary = getFieldErrorSummary(emptyFields)
      summary.showSummary(errorSummary)
      return
    }
    summary.clearSummary()
    setIsSending(true)
    try {
      const user = await loginUser(username, password)
      auth.saveUser(user)
      setPassword('')
      setIsDone(true)
    } catch (error) {
      showLoginError(error)
    }
    setIsSending(false)
  }

  const fieldStatus = getFieldStatus(fieldErrors)
  const buttonText = getButtonText(isSending, loginButtonText, loginSendingText)

  return {
    username,
    password,
    setUsername,
    setPassword,
    fieldStatus,
    isSending,
    isBlocked,
    isDone,
    doneText,
    doneLinkText,
    returnPath,
    buttonText,
    submitForm,
    summary,
    passwordVisibility,
  }
}
