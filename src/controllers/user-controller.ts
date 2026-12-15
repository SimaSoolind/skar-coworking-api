import type { Request, Response } from 'express';
import { pool } from '../config/database.js';
import type { PublicUser } from '../models/public-user.js';


export const getUsers = async (req: Request, res: Response) => {
  const users = await pool.query('SELECT id, username,role FROM users ORDER BY id');
  const userList: PublicUser[] = users.rows;
  res.json(userList);
};
