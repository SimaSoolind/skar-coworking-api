// ZOD-REGLER FÖR BOKNINGAR.
import { z } from 'zod';

export const bookingSchema = z.strictObject(
  {
    room_id: z
      .number({ error: 'Rum-id måste vara ett heltal' })
      .int({ error: 'Rum-id måste vara ett heltal' })
      .min(1, { error: 'Rum-id måste vara minst 1' }),
    start_time: z.iso.datetime({
      error: 'Starttid måste vara ett datum, t.ex. 2026-12-20T09:00:00Z',
    }),
    end_time: z.iso.datetime({
      error: 'Sluttid måste vara ett datum, t.ex. 2026-12-20T10:00:00Z',
    }),
  },
  { error: 'Okänt fält skickades' }
);
