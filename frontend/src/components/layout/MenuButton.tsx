// Knappen Meny i sidhuvudet. Syns bara på mobil
type MenuButtonProps = {
  isOpen: boolean
  text: string
  onToggle: () => void
}

// aria-expanded säger om menyn är öppen. aria-controls pekar på menyn (site-menu)
export const MenuButton = (props: MenuButtonProps) => {
  return (
    <button
      id="menu-button"
      className="btn btn--secondary site-header__toggle"
      type="button"
      aria-expanded={props.isOpen}
      aria-controls="site-menu"
      onClick={props.onToggle}
    >
      {props.text}
    </button>
  )
}
