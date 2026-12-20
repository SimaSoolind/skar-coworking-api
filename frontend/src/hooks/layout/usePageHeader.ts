// Väljer vilket sidhuvud sidan ska ha
import { useLocation } from 'react-router'
import { useAuth } from '../shared/useAuth.ts'

// Sidorna med det enkla sidhuvudet (bara loggan och Till startsidan)
const simpleHeaderPages = ['/login', '/register', '/about', '/privacy', '/accessibility']

// Tre sorters sidhuvud: enkelt, admin eller vanligt.
// En vanlig användare på /admin ser vanliga sidhuvudet och sidan 403
export const usePageHeader = () => {
  const location = useLocation()
  const auth = useAuth()
  const currentPath = location.pathname

  const isSimpleHeaderPage = simpleHeaderPages.includes(currentPath)
  const isAdminPath = currentPath.startsWith('/admin')
  const isAdminPage = auth.isAdmin && isAdminPath
  const isSitePage = !isSimpleHeaderPage && !isAdminPage

  return { isSimpleHeaderPage, isAdminPage, isSitePage }
}
