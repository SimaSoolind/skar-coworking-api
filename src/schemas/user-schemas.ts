// ZOD-REGLER FÖR ANVÄNDARE. (F5)
import { z } from 'zod';

export const registerSchema = z.object({
    username: z.string().min(3).max(50),
    password: z.string().min(8).max(72),
}).strict();

export const loginSchema = z.object({
    username: z.string().min(1).max(50),
    password: z.string().min(1).max(72),
}).strict();