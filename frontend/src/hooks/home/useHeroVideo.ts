// Videon på startsidan. Kan pausas, och står still vid minskad rörelse
import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

// Inställningen "minska rörelse" i datorn eller mobilen
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

// Sant när användaren vill ha mindre rörelse. Testmiljön saknar matchMedia
const prefersReducedMotion = () => {
  if (typeof window.matchMedia !== 'function') {
    return false
  }
  const mediaQuery = window.matchMedia(reducedMotionQuery)
  return mediaQuery.matches
}

// Styr videon och ger pausknappens text och ikon.
// Varför en pausknapp: video som rör sig måste gå att stoppa (WCAG 2.2.2)
export const useHeroVideo = (videoRef: RefObject<HTMLVideoElement | null>) => {
  const startPaused = prefersReducedMotion()
  const [isPaused, setIsPaused] = useState(startPaused)

  // Spelar eller pausar videon när isPaused ändras
  useEffect(() => {
    const video = videoRef.current
    if (video === null) {
      return
    }
    if (isPaused) {
      video.pause()
      return
    }
    // Stoppar webbläsaren videon: visa stillbilden och knappen Spela video
    const showPausedState = () => {
      setIsPaused(true)
    }
    // ?. för att play() inte ger något svar i testmiljön
    const playing = video.play()
    playing?.catch(showPausedState)
  }, [isPaused, videoRef])

  // Knappen Pausa video och Spela video
  const togglePause = () => {
    setIsPaused(!isPaused)
  }

  let buttonLabel = 'Pausa video'
  let iconPath = '/icons/pause.svg'
  if (isPaused) {
    buttonLabel = 'Spela video'
    iconPath = '/icons/play.svg'
  }

  return { isPaused, buttonLabel, iconPath, togglePause }
}
