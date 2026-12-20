// Valen i filtret på sidan Rum
import type { PeopleOption, TypeOption } from '../types/room-filter.ts'

export const typeOptions: TypeOption[] = [
  { label: 'Alla', value: 'all' },
  { label: 'Konferensrum', value: 'conference' },
  { label: 'Arbetsplats', value: 'workspace' },
]

// people = hur många rummet minst ska rymma. 0 = alla rum
export const peopleOptions: PeopleOption[] = [
  { label: 'Alla', people: 0 },
  { label: '1', people: 1 },
  { label: '2–4', people: 4 },
  { label: '5–8', people: 8 },
  { label: '9–12', people: 12 },
]
