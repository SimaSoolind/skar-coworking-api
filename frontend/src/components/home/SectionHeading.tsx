// Rubriken överst i en del av startsidan

type SectionHeadingProps = {
  eyebrow: string
  title: string
  titleId: string
  text: string
}

// tabIndex -1 gör att en länk till rubriken (till exempel #sa-funkar-det) flyttar fokus hit
export const SectionHeading = (props: SectionHeadingProps) => {
  return (
    <div className="section-heading">
      <p className="eyebrow">{props.eyebrow}</p>
      <h2 id={props.titleId} className="display display--sm" tabIndex={-1}>
        {props.title}
      </h2>
      <p className="section-heading__text">{props.text}</p>
    </div>
  )
}
