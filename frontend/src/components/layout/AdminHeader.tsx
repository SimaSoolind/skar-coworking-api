// Sidhuvudet på admin-sidorna
import { NavLink } from 'react-router'
import { useLogout } from '../../hooks/layout/useLogout.ts'
import { useMobileMenu } from '../../hooks/layout/useMobileMenu.ts'
import * as adminTexts from '../../texts/adminTexts.ts'
import { ErrorMessage } from '../shared/ErrorMessage.tsx'
import { Logo } from './Logo.tsx'
import { LogoutButton } from './LogoutButton.tsx'
import { MenuButton } from './MenuButton.tsx'
import { SkipLink } from './SkipLink.tsx'

type AdminLabelProps = {
  className: string
  text: string
}

// Sköld-ikonen med texten Admin (dator) eller Adminläge (mobil)
const AdminLabel = (props: AdminLabelProps) => {
  return (
    <p className={props.className}>
      <img src="/icons/shield.svg" alt="" width="16" height="16" />
      {props.text}
    </p>
  )
}

// Loggan, tre länkar och Logga ut. Samma mobilmeny som det vanliga sidhuvudet
export const AdminHeader = () => {
  const logout = useLogout()
  const menu = useMobileMenu()

  return (
    <header className="site-header admin-header">
      <SkipLink />
      <div className="container site-header__inner">
        <div className="admin-header__brand">
          <Logo />
          <AdminLabel className="admin-badge" text={adminTexts.adminBadgeText} />
        </div>
        <MenuButton isOpen={menu.isOpen} text={menu.buttonText} onToggle={menu.toggleMenu} />
        {/* Ett klick på en länk i menyn stänger mobilmenyn, så att sidan syns direkt */}
        <nav
          id="site-menu"
          className="site-menu"
          data-open={menu.isOpen}
          aria-label={adminTexts.adminNavLabel}
          onClick={menu.closeMenu}
        >
          <ul className="site-menu__links">
            {/* end: länken är bara markerad på /admin, inte på /admin/rooms */}
            <li>
              <NavLink className="nav-link" to="/admin" end>
                {adminTexts.overviewLinkText}
              </NavLink>
            </li>
            <li>
              <NavLink className="nav-link" to="/admin/rooms">
                {adminTexts.roomsLinkText}
              </NavLink>
            </li>
            <li>
              <NavLink className="nav-link" to="/admin/users">
                {adminTexts.usersLinkText}
              </NavLink>
            </li>
          </ul>
          <div className="site-menu__actions">
            <LogoutButton onLogOut={logout.logOut} />
          </div>
        </nav>
      </div>
      <AdminLabel className="admin-strip" text={adminTexts.adminModeText} />
      <div className="container site-header__error">
        <ErrorMessage text={logout.errorMessage} />
      </div>
    </header>
  )
}
