// En del på en info-sida, till exempel "Teknik"
import type { ReactNode } from 'react'

type InfoSectionProps = {
  title: string
  titleId: string
  children: ReactNode
}

// Visar en h2 och innehållet under. Rubriken ger delen sitt namn för skärmläsare
export const InfoSection = (props: InfoSectionProps) => {
  return (
    <section className="info-section" aria-labelledby={props.titleId}>
      <h2 id={props.titleId} className="info-section__title">
        {props.title}
      </h2>
      {props.children}
    </section>
  )
}
