// Knappen Försök igen: en räknare som useEffect lyssnar på
import { useState } from 'react'

// reload() ökar räknaren, då hämtar sidan sin lista igen
export const useReload = () => {
  const [loadCount, setLoadCount] = useState(0)

  const reload = () => {
    setLoadCount(loadCount + 1)
  }

  return { loadCount, reload }
}
