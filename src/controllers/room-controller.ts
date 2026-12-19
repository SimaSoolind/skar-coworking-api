// Visa, skapa, ändra och ta bort rum.
import type { Request, Response } from 'express';
import { pool } from '../config/database.js';
import { redisClient } from '../config/redis.js';
import type { Room } from '../models/room.js';
import { httpError } from '../utils/http-error.js';

export const getRooms = async (req: Request, res: Response) => {
  const cachedRooms = await redisClient.get('rooms');
  if (cachedRooms) {
    const cachedRoomList: Room[] = JSON.parse(cachedRooms);
    return res.json(cachedRoomList);
  }
  const rooms = await pool.query('SELECT * FROM rooms ORDER BY id');
  const roomList: Room[] = rooms.rows;
  await redisClient.setEx('rooms', 60, JSON.stringify(roomList));
  res.json(roomList);
};
export const createRoom = async (req: Request, res: Response) => {
  const name = req.body.name;
  const capacity = req.body.capacity;
  const type = req.body.type;
  const existingRooms = await pool.query(
    'SELECT id FROM rooms WHERE name = $1',
    [name]
  );
  if (existingRooms.rows.length > 0) {
    throw httpError(409, 'Det finns redan ett rum med det namnet');
  }
  const rooms = await pool.query(
    'INSERT INTO rooms (name, capacity, type) VALUES ($1, $2, $3) RETURNING id, name, capacity, type',
    [name, capacity, type]
  );
  const room: Room = rooms.rows[0];
  await redisClient.del('rooms');
  res.status(201).json(room);
};
export const updateRoom = async (req: Request, res: Response) => {
  const roomId = Number(req.params.id);
  if (!Number.isInteger(roomId)) {
    throw httpError(400, 'Ogiltigt id');
  }
  const name = req.body.name;
  const capacity = req.body.capacity;
  const type = req.body.type;
  const existingRooms = await pool.query(
    'SELECT id FROM rooms WHERE name = $1 AND id <> $2',
    [name, roomId]
  );
  if (existingRooms.rows.length > 0) {
    throw httpError(409, 'Det finns redan ett rum med det namnet');
  }
  const rooms = await pool.query(
    'UPDATE rooms SET name = $1, capacity = $2, type = $3 WHERE id = $4 RETURNING id, name, capacity, type',
    [name, capacity, type, roomId]
  );
  if (rooms.rowCount === 0) {
    throw httpError(404, 'Rummet finns inte');
  }
  const room: Room = rooms.rows[0];
  await redisClient.del('rooms');
  res.json(room);
};
export const deleteRoom = async (req: Request, res: Response) => {
  const roomId = Number(req.params.id);
  if (!Number.isInteger(roomId)) {
    throw httpError(400, 'Ogiltigt id');
  }
  const rooms = await pool.query('DELETE FROM rooms WHERE id = $1', [roomId]);
  if (rooms.rowCount === 0) {
    throw httpError(404, 'Rummet finns inte');
  }
  await redisClient.del('rooms');
  res.status(204).send();
};
