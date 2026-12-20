// Kontroller för Logga in och Skapa konto.
// Servern kontrollerar igen i register och login (src/controllers/auth-controller.ts)
import * as accountTexts from '../../texts/accountTexts.ts'
import { getErrorCountText } from '../../texts/commonTexts.ts'
import type {
  FieldErrors,
  FieldStatus,
  PasswordStrength,
  SummaryContent,
  SummaryLine,
} from '../../types/account-form.ts'

// Inga fel: båda fälten har tom feltext
export const noFieldErrors: FieldErrors = { username: '', password: '' }

// Tomt fält ger ett fel. Bara mellanslag i namnet räknas som tomt. I lösenordet är mellanslag tillåtna
export const findEmptyFields = (username: string, password: string): FieldErrors => {
  const fieldErrors: FieldErrors = { username: '', password: '' }
  if (username.trim() === '') {
    fieldErrors.username = accountTexts.emptyUsernameText
  }
  if (password === '') {
    fieldErrors.password = accountTexts.emptyPasswordText
  }
  return fieldErrors
}

// En rad per fel i felrutan överst, i samma ordning som fälten
export const getSummaryLines = (fieldErrors: FieldErrors): SummaryLine[] => {
  const lines: SummaryLine[] = []
  if (fieldErrors.username !== '') {
    lines.push({ fieldId: 'username', text: fieldErrors.username })
  }
  if (fieldErrors.password !== '') {
    lines.push({ fieldId: 'password', text: fieldErrors.password })
  }
  return lines
}

// Sant om minst ett fält har ett fel
export const hasFieldErrors = (fieldErrors: FieldErrors) => {
  const hasUsernameError = fieldErrors.username !== ''
  const hasPasswordError = fieldErrors.password !== ''
  return hasUsernameError || hasPasswordError
}

// Felrutan överst, till exempel "Det finns 2 fel" och en rad per fel.
// Ingen extra text, och skärmläsaren läser inte upp den direkt (isAlert: false)
export const getFieldErrorSummary = (fieldErrors: FieldErrors): SummaryContent => {
  const lines = getSummaryLines(fieldErrors)
  const title = getErrorCountText(lines.length)
  return { title, lines, detail: '', isAlert: false }
}

// Feltexten vid varje fält, och om fältet ska visas som fel
export const getFieldStatus = (fieldErrors: FieldErrors): FieldStatus => {
  const isUsernameInvalid = fieldErrors.username !== ''
  const isPasswordInvalid = fieldErrors.password !== ''
  return {
    usernameError: fieldErrors.username,
    passwordError: fieldErrors.password,
    isUsernameInvalid,
    isPasswordInvalid,
  }
}

// Knappen visar en annan text medan formuläret skickas, till exempel "Loggar in…"
export const getButtonText = (isSending: boolean, buttonText: string, sendingText: string) => {
  if (isSending) {
    return sendingText
  }
  return buttonText
}

// Servern säger inte vilket fält som är fel. Står "lösenord" i texten: lösenordet. Annars: namnet
export const getBackendFieldErrors = (backendText: string): FieldErrors => {
  const isAboutPassword = backendText.toLowerCase().includes('lösenord')
  if (isAboutPassword) {
    return { username: '', password: backendText }
  }
  return { username: backendText, password: '' }
}

// Lösenordets styrka. Bara längden räknas: under 12 tecken svagt, under 16 okej, annars starkt
export const getPasswordStrength = (password: string): PasswordStrength => {
  if (password.length === 0) {
    return 'empty'
  }
  if (password.length < 12) {
    return 'weak'
  }
  if (password.length < 16) {
    return 'okay'
  }
  return 'strong'
}

// Texten under lösenordsfältet, till exempel "Styrka: Svagt"
export const getStrengthText = (strength: PasswordStrength) => {
  if (strength === 'weak') {
    return accountTexts.weakStrengthText
  }
  if (strength === 'okay') {
    return accountTexts.okayStrengthText
  }
  if (strength === 'strong') {
    return accountTexts.strongStrengthText
  }
  return accountTexts.emptyStrengthText
}

// Ikonen bredvid texten. Bara svagt och starkt har en ikon
export const getStrengthIcon = (strength: PasswordStrength) => {
  if (strength === 'weak') {
    return '/icons/warning-small.svg'
  }
  if (strength === 'strong') {
    return '/icons/check-small-success.svg'
  }
  return ''
}
