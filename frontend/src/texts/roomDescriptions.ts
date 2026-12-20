// Korta texter om rummen. Databasen har inga beskrivningar, så de står här

const descriptions: Record<number, string> = {
  1: 'Stor skärm och whiteboard. Passar teammöten och workshops.',
  2: 'Litet och lugnt. Passar ett kundmöte eller ett samtal på tu man hand.',
  3: 'Vid fönstret. Mest dagsljus.',
  4: 'Närmast bäcken i golvet. Svagt porlande ljud.',
  5: 'Mellan växterna. Den tystaste platsen.',
  6: 'Vid stenväggen. Lugn och avskild.',
  7: 'Vårt största rum. Passar utbildningar och längre möten.',
}

// Ger rummets text från dess id. Ett nytt rum utan text får en tom text
export const getRoomDescription = (roomId: number) => {
  return descriptions[roomId] ?? ''
}
