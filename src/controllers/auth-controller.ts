// Adresserna för konto och inloggning. Bara /me kräver token.
import jwt from 'jsonwebtoken';
import type { Request, Response, CookieOptions } from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../config/database.js';
import { httpError } from '../utils/http-error.js';
import type { User } from '../models/user.js';
import type { PublicUser } from '../models/public-user.js';

const isProduction = process.env.NODE_ENV === 'production';
const cookieSettings: CookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: isProduction,
  maxAge: 60 * 60 * 1000,
};
const dummyHash = await bcrypt.hash(' ', 10);
export const register = async (req: Request, res: Response) => {
  const username = req.body.username;
  const existingUsers = await pool.query(
    'SELECT id FROM users WHERE username = $1',
    [username]
  );
  if (existingUsers.rows.length > 0) {
    throw httpError(409, 'Användarnamnet är upptaget');
  }
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const result = await pool.query(
    'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username, role',
    [username, passwordHash]
  );
  res.status(201).json(result.rows[0]);
};
export const login = async (req: Request, res: Response) => {
  const username = req.body.username;
  const users = await pool.query('SELECT * FROM users WHERE username = $1', [
    username,
  ]);
  const user: User | undefined = users.rows[0];

  if (!user) {
    await bcrypt.compare(req.body.password, dummyHash);
    throw httpError(401, 'Fel användarnamn eller lösenord');
  }
  const passwordMatches = await bcrypt.compare(
    req.body.password,
    user.password_hash
  );
  if (!passwordMatches) {
    throw httpError(401, 'Fel användarnamn eller lösenord');
  }
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw httpError(500, 'JWT_SECRET saknas i .env');
  }
  const token = jwt.sign({ id: user.id, role: user.role }, secret, {
    expiresIn: '1h',
  });
  const loggedInUser = {
    id: user.id,
    username: user.username,
    role: user.role,
  };
  res.cookie('token', token, cookieSettings);
  res.json(loggedInUser);
};
export const getMe = async (req: Request, res: Response) => {
  const userId: number = res.locals.user.id;
  const users = await pool.query(
    'SELECT id, username, role FROM users WHERE id = $1',
    [userId]
  );
  const user: PublicUser | undefined = users.rows[0];
  if (!user) {
    throw httpError(404, 'Användaren finns inte');
  }
  res.json(user);
};
export const logout = (req: Request, res: Response) => {
  res.clearCookie('token', cookieSettings);
  res.status(204).send();
};
