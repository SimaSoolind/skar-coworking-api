// Typer för info-sidorna

// En punkt i en lista. title är det feta ordet först, tom text betyder ingen fet början
export type InfoPoint = {
  title: string
  text: string
}

// En grupp med rubrik och punkter, till exempel "REST-API" i Node-delen på sidan Om projektet
export type InfoGroup = {
  title: string
  points: InfoPoint[]
}

// Ett lager i säkerhetsbilden, till exempel "Lager 3 · API"
export type DefenseLayer = {
  name: string
  text: string
}

// En ruta i arkitekturbilden, till exempel "Frontend" och "React + TypeScript"
export type ArchitecturePart = {
  name: string
  tools: string
}
