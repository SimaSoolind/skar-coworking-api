// Knappen Visa lösenord: byter mellan dolt och synligt
import { useState } from 'react'
import { hidePasswordText, showPasswordText } from '../../texts/accountTexts.ts'
import type { PasswordVisibility } from '../../types/account-form.ts'

// Lösenordet är dolt från början. type="password" visar prickar, type="text" visar bokstäverna
export const usePasswordVisibility = (): PasswordVisibility => {
  const [isVisible, setIsVisible] = useState(false)

  let inputType: 'text' | 'password' = 'password'
  let buttonText = showPasswordText
  if (isVisible) {
    inputType = 'text'
    buttonText = hidePasswordText
  }

  const togglePassword = () => {
    setIsVisible(!isVisible)
  }

  return { isVisible, inputType, buttonText, togglePassword }
}
