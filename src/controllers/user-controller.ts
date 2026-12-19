import type { Request, Response } from 'express';
import { pool } from '../config/database.js';
import type { PublicUser } from '../models/public-user.js';
import { httpError } from '../utils/http-error.js';

export const getUsers = async (req: Request, res: Response) => {
  const users = await pool.query('SELECT id, username, role FROM users ORDER BY id');
  const userList: PublicUser[] = users.rows;
  res.json(userList);
};

export const deleteUser = async (req: Request, res: Response) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId)) {
    throw httpError(400, 'Ogiltigt id');
  }
  const loggedInUserId: number = res.locals.user.id;
  if (userId === loggedInUserId) {
    throw httpError(403, 'Du kan inte ta bort ditt eget konto');
  }
  const users = await pool.query('DELETE FROM users WHERE id = $1', [userId]);
  if (users.rowCount === 0) {
    throw httpError(404, 'Användaren finns inte');
  }
  res.status(204).send();
};

