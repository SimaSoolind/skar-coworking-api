// Ett val i filtret. Vald knapp har bock, inte bara färg

type FilterChipProps = {
  label: string
  value: string
  isPressed: boolean
  onChoose: (value: string) => void
}

// Visar knappen. Ett klick skickar knappens värde till onChoose
export const FilterChip = (props: FilterChipProps) => {
  // Talar om för filtret vilket värde knappen har
  const chooseThisValue = () => {
    props.onChoose(props.value)
  }

  return (
    <button className="filter-chip" type="button" aria-pressed={props.isPressed} onClick={chooseThisValue}>
      {props.isPressed && <img src="/icons/check.svg" alt="" width="16" height="16" />}
      {props.label}
    </button>
  )
}
