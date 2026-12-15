// KONTROLLERAR DATAN MED ZOD innan controllern körs.
import type { Request, Response, NextFunction } from 'express';
import { registerSchema, loginSchema } from '../schemas/user-schemas.js';
import { roomSchema } from '../schemas/room-schemas.js';
import { bookingSchema } from '../schemas/booking-schemas.js';

export const validateRegister = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // kolla datan mot reglerna
  const result = registerSchema.safeParse(req.body ?? {});
  if (!result.success) {
    const firstError = result.error.issues[0]?.message ?? 'Ogiltig data';
    return res.status(400).json({ error: firstError });
  }
  next();
};
export const validateLogin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = loginSchema.safeParse(req.body ?? {});
  if (!result.success) {
    const firstError = result.error.issues[0]?.message ?? 'Ogiltig data';
    return res.status(400).json({ error: firstError });
  }
  next();
};
export const validateRoom = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = roomSchema.safeParse(req.body ?? {});
  if (!result.success) {
    const firstError = result.error.issues[0]?.message ?? 'Ogiltig data';
    return res.status(400).json({ error: firstError });
  }
  next();
};
export const validateBooking = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = bookingSchema.safeParse(req.body ?? {});
  if (!result.success) {
    const firstError = result.error.issues[0]?.message ?? 'Ogiltig data';
    return res.status(400).json({ error: firstError });
  }
  const startTime = new Date(result.data.start_time);
  const endTime = new Date(result.data.end_time);
  if (endTime <= startTime) {
    return res
      .status(400)
      .json({ error: 'Sluttiden måste vara efter starttiden' });
  }
  next();
};
