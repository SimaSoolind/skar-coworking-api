// En siffra med text, till exempel "7 rum att boka"

type StatItemProps = {
  value: number
  label: string
}

// Siffran stor, texten under
export const StatItem = (props: StatItemProps) => {
  return (
    <li className="stat">
      <span className="stat__value">{props.value}</span>
      <span className="stat__label">{props.label}</span>
    </li>
  )
}
