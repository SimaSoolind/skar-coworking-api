// Släpper bara igenom den som har en giltig token
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { httpError } from '../utils/http-error.js';

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const header = req.headers.authorization;
  const headerToken = header?.split(' ')[1];
  const cookieToken: string | undefined = req.cookies.token;
  const token = headerToken ?? cookieToken;
  if (!token) {
    throw httpError(401, 'Du måste logga in');
  }
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw httpError(500, 'JWT_SECRET saknas i .env');
  }
  try {
    res.locals.user = jwt.verify(token, secret, { algorithms: ['HS256'] });
    next();
  } catch {
    throw httpError(401, 'Du måste logga in');
  }
};
