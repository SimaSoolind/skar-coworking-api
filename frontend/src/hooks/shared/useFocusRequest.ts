// Flyttar fokus till ett id, när sidan har ritats om
import { useEffect, useState } from 'react'

// requestFocus('step-heading') ger rubriken fokus när den finns på sidan
export const useFocusRequest = () => {
  // Ett nytt objekt varje gång, så att samma id kan få fokus igen
  const [focusRequest, setFocusRequest] = useState({ elementId: '' })

  // Varför useEffect: elementet måste finnas på sidan innan det kan få fokus
  useEffect(() => {
    if (focusRequest.elementId === '') {
      return
    }
    const element = document.getElementById(focusRequest.elementId)
    if (element !== null) {
      element.focus()
    }
  }, [focusRequest])

  // Ber om fokus till ett id
  const requestFocus = (elementId: string) => {
    setFocusRequest({ elementId })
  }

  return requestFocus
}
