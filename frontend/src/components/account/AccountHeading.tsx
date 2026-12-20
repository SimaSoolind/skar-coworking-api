// Rubriken överst i kontokortet
type AccountHeadingProps = {
  title: string
  lead?: string
}

// Rubriken, och ingressen under om den finns
export const AccountHeading = (props: AccountHeadingProps) => {
  return (
    <div className="account-heading">
      <h1>{props.title}</h1>
      {props.lead && <p className="account-heading__lead">{props.lead}</p>}
    </div>
  )
}
