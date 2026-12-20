// Felrutan överst i formuläret. Får fokus när den visas
import type { MouseEvent } from 'react'
import type { ErrorSummaryState } from '../../types/account-form.ts'

type ErrorSummaryLinkProps = {
  fieldId: string
  text: string
  onChooseField: (fieldId: string) => void
}

// En länk per fel. Klick flyttar fokus till fältet
const ErrorSummaryLink = (props: ErrorSummaryLinkProps) => {
  const fieldLink = '#' + props.fieldId

  // preventDefault: sidan hoppar inte, fokus flyttas i stället till fältet
  const chooseThisField = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    props.onChooseField(props.fieldId)
  }

  return (
    <li>
      <a href={fieldLink} onClick={chooseThisField}>
        {props.text}
      </a>
    </li>
  )
}

type ErrorSummaryProps = {
  summary: ErrorSummaryState
}

// Visar rubriken, en länk per fel och ibland en förklaring. Tom rubrik visar inget
export const ErrorSummary = (props: ErrorSummaryProps) => {
  const summary = props.summary

  return (
    <>
      {summary.title && (
        <div className="notice notice--error error-summary" id="error-summary" tabIndex={-1} role={summary.role}>
          <p className="error-summary__title">
            <img src="/icons/warning.svg" alt="" width="20" height="20" />
            <span>{summary.title}</span>
          </p>
          {summary.hasLines && (
            <ul className="error-summary__list">
              {summary.lines.map((line) => (
                <ErrorSummaryLink
                  key={line.fieldId}
                  fieldId={line.fieldId}
                  text={line.text}
                  onChooseField={summary.focusField}
                />
              ))}
            </ul>
          )}
          {summary.detail && <p className="error-summary__detail">{summary.detail}</p>}
        </div>
      )}
    </>
  )
}
