// Sidfoten på alla sidor
import { NavLink } from 'react-router'
import { newTabText } from '../../texts/commonTexts.ts'
import { Logo } from './Logo.tsx'

type IconLinkProps = {
  href: string
  iconPath: string
  text: string
}

// En rund ikonlänk. Öppnas i en ny flik
const IconLink = (props: IconLinkProps) => {
  return (
    <a className="icon-button" href={props.href} target="_blank" rel="noopener noreferrer">
      <img src={props.iconPath} alt="" width="20" height="20" />
      <span className="visually-hidden">
        {props.text} {newTabText}
      </span>
    </a>
  )
}

// Loggan, länkar till informationssidorna och till GitHub och LinkedIn
export const SiteFooter = () => {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__row">
          <Logo />
          <nav aria-label="Sidfot">
            <ul className="site-footer__links">
              <li>
                <NavLink className="nav-link" to="/rooms">
                  Rummen
                </NavLink>
              </li>
              <li>
                <NavLink className="nav-link" to="/about">
                  Om projektet
                </NavLink>
              </li>
              <li>
                <NavLink className="nav-link" to="/accessibility">
                  Tillgänglighet
                </NavLink>
              </li>
              <li>
                <NavLink className="nav-link" to="/privacy">
                  Integritet
                </NavLink>
              </li>
            </ul>
          </nav>
          <div className="site-footer__icons">
            <IconLink
              href="https://github.com/SimaSoolind"
              iconPath="/icons/github.svg"
              text="Sima Soolind på GitHub"
            />
            <IconLink
              href="https://www.linkedin.com/in/sima-soolind"
              iconPath="/icons/linkedin.svg"
              text="Sima Soolind på LinkedIn"
            />
          </div>
        </div>
        <p className="site-footer__copy">© 2026 Skär Coworking · Ett portföljprojekt av Sima Soolind</p>
      </div>
    </footer>
  )
}
