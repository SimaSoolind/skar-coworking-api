// Sidans titel i webbläsarens flik. Skärmläsaren läser den först
import { useEffect } from 'react'

// Bara fast text, till exempel "Rum – Skär Coworking". Aldrig ditt användarnamn
export const usePageTitle = (pageName: string) => {
  useEffect(() => {
    document.title = pageName + ' – Skär Coworking'
  }, [pageName])
}
