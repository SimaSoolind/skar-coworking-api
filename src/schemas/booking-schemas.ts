// ZOD-REGLER FÖR BOKNINGAR. (F5)
// room_id, start_time och end_time. Aldrig user_id: det tas från inloggningen. Alltid .strict().
import { z } from 'zod';

export const bookingSchema = z
  .object({
    room_id: z.number().int().min(1),
    start_time: z.iso.datetime(),
    end_time: z.iso.datetime(),
  })
  .strict();
