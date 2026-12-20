// Logotypen. En länk till startsidan
import { Link } from 'react-router'

// Visar stjärnan och namnet som en länk till startsidan
export const Logo = () => {
  return (
    <Link className="logo" to="/" aria-label="Skär Coworking – startsida">
      <img className="logo__mark" src="/icons/mark.svg" alt="" width="18" height="18" />
      <span className="logo__name">Skär</span>
      <span className="logo__word">coworking</span>
    </Link>
  )
}
