// Felrutan när en lista inte kan hämtas, med knappen Försök igen
import { tryAgainText } from '../../texts/commonTexts.ts'
import { BookingErrorNotice } from './BookingErrorNotice.tsx'

type LoadErrorProps = {
  id: string
  title: string
  text: string
  onTryAgain: () => void
}

// Försök igen hämtar listan på nytt
export const LoadError = (props: LoadErrorProps) => {
  return (
    <>
      <BookingErrorNotice id={props.id} title={props.title} text={props.text} />
      <button className="btn btn--secondary retry-button" type="button" onClick={props.onTryAgain}>
        {tryAgainText}
      </button>
    </>
  )
}
