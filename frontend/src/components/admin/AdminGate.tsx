// Spärren för admin-sidorna: bara Admin ser innehållet
import type { ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '../../hooks/shared/useAuth.ts'
import * as adminTexts from '../../texts/adminTexts.ts'

// 403-sidan: inloggad men inte Admin
const NoAccess = () => {
  return (
    <main id="main" className="container admin-page" data-context="app">
      <div className="surface-card no-access">
        <h1 className="no-access__title">{adminTexts.noAccessTitle}</h1>
        <p className="no-access__text">{adminTexts.noAccessText}</p>
        <Link className="btn no-access__link" to="/">
          {adminTexts.toStartPageText}
        </Link>
      </div>
    </main>
  )
}

type AdminGateProps = {
  children: ReactNode
}

// Utloggad: till Logga in. Inte Admin: sidan 403. Medan inloggningen kontrolleras: inget.
// Servern kollar ändå varje anrop: 401 i auth-middleware.ts, 403 i admin-middleware.ts
export const AdminGate = (props: AdminGateProps) => {
  const auth = useAuth()
  const isLoggedOut = !auth.isChecking && !auth.isLoggedIn
  const isNotAdmin = !auth.isChecking && auth.isLoggedIn && !auth.isAdmin
  const isAdmin = !auth.isChecking && auth.isAdmin

  return (
    <>
      {isLoggedOut && <Navigate to="/login" replace />}
      {isNotAdmin && <NoAccess />}
      {isAdmin && props.children}
    </>
  )
}
