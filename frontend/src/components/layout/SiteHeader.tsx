// Sidhuvudet på alla sidor. På mobil ligger länkarna bakom knappen Meny
import { Link, NavLink } from 'react-router'
import { useAuth } from '../../hooks/shared/useAuth.ts'
import { useLogout } from '../../hooks/layout/useLogout.ts'
import { useMobileMenu } from '../../hooks/layout/useMobileMenu.ts'
import { ErrorMessage } from '../shared/ErrorMessage.tsx'
import { Logo } from './Logo.tsx'
import { LogoutButton } from './LogoutButton.tsx'
import { MenuButton } from './MenuButton.tsx'
import { SkipLink } from './SkipLink.tsx'

// Loggan och menyn. Länkarna beror på om du är utloggad, vanlig användare eller Admin
export const SiteHeader = () => {
  const auth = useAuth()
  const logout = useLogout()
  const menu = useMobileMenu()
  const isLoggedOut = !auth.isLoggedIn

  // Ditt namn i menyn. React visar det som vanlig text, aldrig som kod (skydd mot XSS)
  let username = ''
  if (auth.user !== null) {
    username = auth.user.username
  }

  return (
    <header className="site-header">
      <SkipLink />
      <div className="container site-header__inner">
        <Logo />
        <MenuButton isOpen={menu.isOpen} text={menu.buttonText} onToggle={menu.toggleMenu} />
        {/* Ett klick på en länk i menyn stänger mobilmenyn, så att sidan syns direkt */}
        <nav
          id="site-menu"
          className="site-menu"
          data-open={menu.isOpen}
          aria-label="Huvudmeny"
          onClick={menu.closeMenu}
        >
          <ul className="site-menu__links">
            <li>
              <NavLink className="nav-link" to="/rooms">
                Rummen
              </NavLink>
            </li>
            {isLoggedOut && (
              <>
                <li>
                  <a className="nav-link" href="/#sa-funkar-det">
                    Så funkar det
                  </a>
                </li>
                <li>
                  <a className="nav-link" href="/#i-siffror">
                    I siffror
                  </a>
                </li>
                <li>
                  <NavLink className="nav-link" to="/about">
                    Om projektet
                  </NavLink>
                </li>
              </>
            )}
            {auth.isLoggedIn && (
              <li>
                <NavLink className="nav-link" to="/bookings">
                  Mina bokningar
                </NavLink>
              </li>
            )}
            {auth.isAdmin && (
              <>
                <li>
                  <NavLink className="nav-link" to="/admin/rooms">
                    Admin: rum
                  </NavLink>
                </li>
                <li>
                  <NavLink className="nav-link" to="/admin/users">
                    Admin: användare
                  </NavLink>
                </li>
              </>
            )}
          </ul>
          <div className="site-menu__actions">
            {isLoggedOut && (
              <Link className="btn btn--secondary site-menu__login" to="/login">
                Logga in
              </Link>
            )}
            {auth.isLoggedIn && (
              <>
                <span className="text-muted site-menu__user">{username}</span>
                <LogoutButton onLogOut={logout.logOut} />
              </>
            )}
            <Link className="btn site-menu__book" to="/book">
              Boka ett rum
            </Link>
          </div>
        </nav>
      </div>
      <div className="container site-header__error">
        <ErrorMessage text={logout.errorMessage} />
      </div>
    </header>
  )
}
