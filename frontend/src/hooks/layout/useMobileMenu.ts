// Mobilmenyn: öppen eller stängd
import { useEffect, useState } from 'react'

// Öppna och stäng. Esc stänger och flyttar fokus till knappen Meny
export const useMobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    // Lyssnar på tangenterna bara medan menyn är öppen
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }
      setIsOpen(false)
      const menuButton = document.getElementById('menu-button')
      if (menuButton !== null) {
        menuButton.focus()
      }
    }

    const stopListening = () => {
      document.removeEventListener('keydown', closeOnEscape)
    }

    document.addEventListener('keydown', closeOnEscape)
    return stopListening
  }, [isOpen])

  // Knappen Meny och Stäng
  const toggleMenu = () => {
    setIsOpen(!isOpen)
  }

  // Stänger menyn, till exempel när du klickar på en länk
  const closeMenu = () => {
    setIsOpen(false)
  }

  let buttonText = 'Meny'
  if (isOpen) {
    buttonText = 'Stäng'
  }

  return { isOpen, buttonText, toggleMenu, closeMenu }
}
