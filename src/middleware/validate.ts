// KONTROLLERAR DATAN MED ZOD innan controllern körs. (F5)
// Fel data → svarar 400 och stoppar. Rätt data → next().
import type { Request, Response, NextFunction } from 'express';
import { registerSchema, loginSchema } from '../schemas/user-schemas.js';

export const validateRegister = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // kolla datan mot reglerna
  const result = registerSchema.safeParse(req.body);
  // fel data: svara 400
  if (!result.success) {
    return res.status(400).json({ error: 'Ogiltig data' });
  }
  next();
};
export const validateLogin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // kolla datan mot reglerna
  const result = loginSchema.safeParse(req.body);
  // fel data: svara 400
  if (!result.success) {
    return res.status(400).json({ error: 'Ogiltig data' });
  }
  next();
};
