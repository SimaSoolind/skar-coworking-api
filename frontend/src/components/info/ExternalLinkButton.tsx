// En länk till en annan webbplats. Öppnas i en ny flik
import { newTabText } from '../../texts/commonTexts.ts'

type ExternalLinkButtonProps = {
  href: string
  text: string
  className: string
}

// Länken ser ut som en knapp. Den dolda texten säger till skärmläsaren att en ny flik öppnas.
// Varför rel="noopener noreferrer": den andra webbplatsen kan inte styra vår flik (säkerhet)
export const ExternalLinkButton = (props: ExternalLinkButtonProps) => {
  return (
    <a className={props.className} href={props.href} target="_blank" rel="noopener noreferrer">
      {props.text}
      <span className="visually-hidden"> {newTabText}</span>
    </a>
  )
}
