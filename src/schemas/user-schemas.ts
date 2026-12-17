// ZOD-REGLER FÖR ANVÄNDARE.
import { z } from 'zod';

const allowedUsernameCharacters = /^[a-zA-Z0-9åäöÅÄÖ_-]+$/;
export const registerSchema = z.strictObject(
  {
    username: z
      .string({ error: 'Användarnamn saknas' })
      .min(3, { error: 'Användarnamnet måste ha minst 3 tecken' })
      .max(50, { error: 'Användarnamnet får ha högst 50 tecken' })
      .regex(allowedUsernameCharacters, {
        error: 'Användarnamnet får bara ha bokstäver, siffror, - och _',
      }),
    password: z
      .string({ error: 'Lösenord saknas' })
      .min(8, { error: 'Lösenordet måste ha minst 8 tecken' })
      .max(72, { error: 'Lösenordet får ha högst 72 tecken' }),
  },
  { error: 'Okänt fält skickades' }
);

export const loginSchema = z.strictObject(
  {
    username: z
      .string({ error: 'Användarnamn saknas' })
      .min(1, { error: 'Användarnamn saknas' })
      .max(50, { error: 'Användarnamnet får ha högst 50 tecken' }),
    password: z
      .string({ error: 'Lösenord saknas' })
      .min(1, { error: 'Lösenord saknas' })
      .max(72, { error: 'Lösenordet får ha högst 72 tecken' }),
  },
  { error: 'Okänt fält skickades' }
);
