// Rutan när inloggningen eller kontot lyckades
import { Link } from 'react-router'
import { SuccessNotice } from '../shared/SuccessNotice.tsx'

type AccountDoneProps = {
  title: string
  text: string
  linkText: string
  linkPath: string
  linkClassName: string
}

// Logga in har en ljus knapp, Skapa konto en mörk
export const AccountDone = (props: AccountDoneProps) => {
  return (
    <>
      <SuccessNotice title={props.title} text={props.text} />
      <Link className={props.linkClassName} to={props.linkPath}>
        {props.linkText}
      </Link>
    </>
  )
}
