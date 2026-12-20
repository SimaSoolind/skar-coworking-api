// Den rullande texten på startsidan. Den kan pausas
import { useState } from 'react'

// Orden som rullar. roomCount kommer från useRoomNumbers. 0 rum: ingen rad om rummen
export const useMarquee = (roomCount: number) => {
  const [isPaused, setIsPaused] = useState(false)

  const items = ['Boka på sekunder', 'Inga dubbelbokningar', 'Live-uppdateringar']
  if (roomCount > 0) {
    items.push(roomCount + ' rum')
  }
  items.push('Säker inloggning')

  // Knappen Pausa och Spela
  const togglePause = () => {
    setIsPaused(!isPaused)
  }

  let iconPath = '/icons/pause.svg'
  if (isPaused) {
    iconPath = '/icons/play.svg'
  }

  return { items, isPaused, iconPath, togglePause }
}
