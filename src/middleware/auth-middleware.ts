// Släpper bara igenom den som har en giltig token
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { httpError } from '../utils/http-error.js';
import { pool } from '../config/database.js';

export const authMiddleware = async (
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
  } catch {
    throw httpError(401, 'Du måste logga in');
  }
  const userId: number = res.locals.user.id;
  const users = await pool.query('SELECT id FROM users WHERE id = $1', [
    userId,
  ]);
  if (users.rowCount === 0) {
    throw httpError(401, 'Du måste logga in');
  }
  next();
};
