// Typer för filtret på sidan Rum

// Vilken typ som visas. 'all' betyder alla typer
export type RoomTypeChoice = 'all' | 'workspace' | 'conference'

// Ett val i filtret: texten på knappen och värdet
export type TypeOption = {
  label: string
  value: RoomTypeChoice
}

// Ett val för antal personer. people är hur många som ska få plats, 0 betyder alla
export type PeopleOption = {
  label: string
  people: number
}
