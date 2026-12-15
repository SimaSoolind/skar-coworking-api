// ZOD-REGLER FÖR RUM.
import { z } from 'zod';

export const roomSchema = z.strictObject(
  {
    name: z
      .string({ error: 'Namn saknas' })
      .min(1, { error: 'Namn saknas' })
      .max(100, { error: 'Namnet får ha högst 100 tecken' }),
    capacity: z
      .number({ error: 'Kapacitet måste vara ett heltal' })
      .int({ error: 'Kapacitet måste vara ett heltal' })
      .min(1, { error: 'Kapacitet måste vara minst 1' }),
    type: z.enum(['workspace', 'conference'], {
      error: 'Typ måste vara workspace eller conference',
    }),
  },
  { error: 'Okänt fält skickades' }
);
