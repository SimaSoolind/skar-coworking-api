// Rutan Logga in på sidan Mina bokningar
import { Link } from 'react-router'
import { logInText, mustLogInText } from '../../texts/myBookingsTexts.ts'

// En text och knappen Logga in
export const MyBookingsLogin = () => {
  return (
    <section className="my-bookings-login">
      <p>{mustLogInText}</p>
      <Link className="btn" to="/login">
        {logInText}
      </Link>
    </section>
  )
}
