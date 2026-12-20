// Typer för Logga in och Skapa konto

// En rad i felsammanfattningen: texten och fältet som raden leder till
export type SummaryLine = {
  fieldId: string
  text: string
}

// Felen som står vid fälten. Tom text = inget fel
export type FieldErrors = {
  username: string
  password: string
}

// Hur starkt lösenordet är. empty = inget skrivet än
export type PasswordStrength = 'empty' | 'weak' | 'okay' | 'strong'

// Det som felsammanfattningen visar. isAlert = läses upp direkt (för många försök, eller när ett rum inte gick att spara)
export type SummaryContent = {
  title: string
  lines: SummaryLine[]
  detail: string
  isAlert: boolean
}

// Det som sidan får från useErrorSummary och skickar vidare till ErrorSummary
export type ErrorSummaryState = {
  title: string
  lines: SummaryLine[]
  hasLines: boolean
  detail: string
  role: 'alert' | undefined
  focusField: (fieldId: string) => void
}

// Knappen "Visa lösenord": om lösenordet syns, fältets typ och knappens text
export type PasswordVisibility = {
  isVisible: boolean
  inputType: 'text' | 'password'
  buttonText: string
  togglePassword: () => void
}

// Felen vid fälten som sidan visar, och om fältet ska markeras som fel
export type FieldStatus = {
  usernameError: string
  passwordError: string
  isUsernameInvalid: boolean
  isPasswordInvalid: boolean
}
