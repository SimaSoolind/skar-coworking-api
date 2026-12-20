// Raden längst ner: "Har du inget konto? Skapa konto"
import { Link } from 'react-router'

type AccountSwitchTextProps = {
  question: string
  linkText: string
  to: string
}

// Frågan och länken till den andra sidan
export const AccountSwitchText = (props: AccountSwitchTextProps) => {
  return (
    <p className="account-switch">
      {props.question} <Link to={props.to}>{props.linkText}</Link>
    </p>
  )
}
