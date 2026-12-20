// Är skärmen bred? Admin visar tabell på dator och kort på mobil
import { useEffect, useState } from 'react'

// Bredare än 768 pixlar räknas som dator
const wideScreenQuery = '(min-width: 768px)'

// Testmiljön (jsdom) saknar matchMedia
const hasMatchMedia = () => {
  return typeof window.matchMedia === 'function'
}

// Utan matchMedia visas tabellen
const readIsWideScreen = () => {
  if (!hasMatchMedia()) {
    return true
  }
  const mediaQuery = window.matchMedia(wideScreenQuery)
  return mediaQuery.matches
}

// Sant på dator, falskt på mobil. Ändras när fönstret byter storlek
export const useIsWideScreen = () => {
  const [isWideScreen, setIsWideScreen] = useState(readIsWideScreen())

  useEffect(() => {
    if (!hasMatchMedia()) {
      return
    }
    // Lyssnar på när fönstret blir bredare eller smalare
    const mediaQuery = window.matchMedia(wideScreenQuery)

    const updateWidth = () => {
      setIsWideScreen(mediaQuery.matches)
    }

    const stopListening = () => {
      mediaQuery.removeEventListener('change', updateWidth)
    }

    mediaQuery.addEventListener('change', updateWidth)
    return stopListening
  }, [])

  return isWideScreen
}
