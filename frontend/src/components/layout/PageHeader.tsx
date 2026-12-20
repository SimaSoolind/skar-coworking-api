// Sidhuvudet överst på varje sida
import { Link } from 'react-router'
import { usePageHeader } from '../../hooks/layout/usePageHeader.ts'
import { AdminHeader } from './AdminHeader.tsx'
import { Logo } from './Logo.tsx'
import { SiteHeader } from './SiteHeader.tsx'
import { SkipLink } from './SkipLink.tsx'

// Det enkla sidhuvudet på Logga in och Skapa konto
const AccountHeader = () => {
  return (
    <header className="site-header">
      <SkipLink />
      <div className="container site-header__inner">
        <Logo />
        <Link className="btn btn--ghost account-header__home" to="/">
          Till startsidan
        </Link>
      </div>
    </header>
  )
}

// Visar ett av tre: enkelt, admin eller vanligt med menyn
export const PageHeader = () => {
  const pageHeader = usePageHeader()

  return (
    <>
      {pageHeader.isSimpleHeaderPage && <AccountHeader />}
      {pageHeader.isAdminPage && <AdminHeader />}
      {pageHeader.isSitePage && <SiteHeader />}
    </>
  )
}
