// Ikon och användarnamn i Alla bokningar
type PersonNameProps = {
  username: string
}

// Ikonen är bara för ögat (alt=""), namnet läses upp
export const PersonName = (props: PersonNameProps) => {
  return (
    <span className="admin-user-name">
      <img src="/icons/person.svg" alt="" width="16" height="16" />
      {props.username}
    </span>
  )
}
