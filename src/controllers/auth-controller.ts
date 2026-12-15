// JOBBET FÖR INLOGGNING. (F6)
// register: hashar lösenordet med bcrypt och sparar användaren. login: kontrollerar lösenordet och skapar en JWT.
import jwt from 'jsonwebtoken';
import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../config/database.js';
import { httpError } from '../utils/http-error.js';
import type { User } from '../models/user.js';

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
  res.json({ token });
};
