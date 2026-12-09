// ZOD-REGLER FÖR RUM. (F5)
// name, capacity (minst 1) och type (workspace eller conference). Alltid .strict().

// ZOD-REGLER FÖR ANVÄNDARE. (F5)
import { z } from 'zod';

export const roomSchema = z.object({
    name: z.string().min(1).max(100),
    capacity: z.number().int().min(1),
     type: z.enum(['workspace', 'conference'])
}).strict();

