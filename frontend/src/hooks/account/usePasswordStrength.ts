// Styrkemätaren under lösenordet i Skapa konto
import { useEffect, useState } from 'react'
import { getPasswordStrength, getStrengthIcon, getStrengthText } from '../../utils/account/accountValidation.ts'
import type { PasswordStrength } from '../../types/account-form.ts'

// Hur länge den väntar, i millisekunder
const strengthDelay = 500

// Räknar ut styrkan en stund efter att du slutat skriva
export const usePasswordStrength = (password: string) => {
  const [strength, setStrength] = useState<PasswordStrength>('empty')

  // Väntar 500 ms, så att skärmläsaren inte läser upp texten vid varje tecken
  useEffect(() => {
    const updateStrength = () => {
      const newStrength = getPasswordStrength(password)
      setStrength(newStrength)
    }
    const timer = setTimeout(updateStrength, strengthDelay)

    const stopTimer = () => {
      clearTimeout(timer)
    }
    return stopTimer
  }, [password])

  const strengthText = getStrengthText(strength)
  const strengthIcon = getStrengthIcon(strength)
  return { strength, strengthText, strengthIcon }
}
