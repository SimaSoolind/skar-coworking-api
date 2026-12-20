// Logiken för Skapa konto
import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { loginUser, registerUser } from '../../api/auth.ts'
import { getErrorMessage, getErrorStatus } from '../../api/http.ts'
import {
  getWelcomeText,
  registerButtonText,
  registerFailedTitle,
  registerSendingText,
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
import { useAuth } from '../shared/useAuth.ts'
import { useErrorSummary } from '../shared/useErrorSummary.ts'
import { usePasswordStrength } from './usePasswordStrength.ts'
import { usePasswordVisibility } from './usePasswordVisibility.ts'

// Kontrollerar tomma fält, skapar kontot, loggar in och visar Välkommen
export const useRegisterForm = () => {
  const auth = useAuth()
  const summary = useErrorSummary()
  const passwordVisibility = usePasswordVisibility()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const passwordStrength = usePasswordStrength(password)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>(noFieldErrors)
  const [isSending, setIsSending] = useState(false)
  const [welcomeText, setWelcomeText] = useState('')

  // Serverns fel visas vid rätt fält och i felrutan.
  // 409 = namnet är upptaget. 400 = något fält är fel
  const showRegisterError = (error: unknown) => {
    const status = getErrorStatus(error)
    const backendText = getErrorMessage(error)
    let backendErrors = noFieldErrors
    if (status === 409) {
      backendErrors = { username: backendText, password: '' }
    }
    if (status === 400) {
      backendErrors = getBackendFieldErrors(backendText)
    }
    setFieldErrors(backendErrors)
    const isFieldError = hasFieldErrors(backendErrors)
    if (isFieldError) {
      const errorSummary = getFieldErrorSummary(backendErrors)
      summary.showSummary(errorSummary)
      return
    }
    // Felet hör inte till ett fält: en rubrik och serverns text
    summary.showSummary({ title: registerFailedTitle, lines: [], detail: backendText, isAlert: false })
  }

  // register skapar kontot, sedan login (src/controllers/auth-controller.ts)
  const submitForm = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSending) {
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
      await registerUser(username, password)
      const user = await loginUser(username, password)
      auth.saveUser(user)
      setPassword('')
      const welcome = getWelcomeText(user.username)
      setWelcomeText(welcome)
    } catch (error) {
      showRegisterError(error)
    }
    setIsSending(false)
  }

  const fieldStatus = getFieldStatus(fieldErrors)
  const isDone = welcomeText !== ''
  const buttonText = getButtonText(isSending, registerButtonText, registerSendingText)

  return {
    username,
    password,
    setUsername,
    setPassword,
    fieldStatus,
    isSending,
    isDone,
    welcomeText,
    buttonText,
    submitForm,
    summary,
    passwordVisibility,
    passwordStrength,
  }
}
