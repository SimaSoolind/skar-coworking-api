// JOBBET FÖR RUM, funktionerna som routes pekar på.
// Läser req (params, query, body), frågar databasen och skickar svar med res.status
import type { Request, Response } from 'express';
import { pool } from '../config/database.js';
import type { Room } from '../models/room.js';
import { httpError } from '../utils/http-error.js';

export const getRooms = async (req: Request, res: Response) => {
  const rooms = await pool.query('SELECT * FROM rooms ORDER BY id');
  const roomList: Room[] = rooms.rows;
  res.json(roomList);
};
export const createRoom = async (req: Request, res: Response) => {
  const name = req.body.name;
  const capacity = req.body.capacity;
  const type = req.body.type;
  const rooms = await pool.query(
    'INSERT INTO rooms( name, capacity, type) VALUES ($1, $2, $3) RETURNING id, name, capacity,type',
    [name, capacity, type]
  );
  const room: Room = rooms.rows[0];
  res.status(201).json(room);
};
export const updateRoom = async (req: Request, res: Response) => {
  const roomId = Number(req.params.id);
  if (!Number.isInteger(roomId)) {
    throw httpError(400, 'Ogiltig id');
  }
  const name = req.body.name;
  const capacity = req.body.capacity;
  const type = req.body.type;
  const rooms = await pool.query(
    'UPDATE rooms SET name = $1, capacity = $2, type = $3 WHERE id = $4 RETURNING id, name, capacity, type',
    [name, capacity, type, roomId]
  );
  if (rooms.rowCount === 0) {
    throw httpError(404, ' Rummet finns inte');
  }
  const room: Room = rooms.rows[0];
  res.json(room);
};
export const deleteRoom = async (req: Request, res: Response) => {
  const roomId = Number(req.params.id);
  if (!Number.isInteger(roomId)) {
    throw httpError(400, ' Ogiltig id');
  }
  const rooms = await pool.query('DELETE FROM rooms WHERE id = $1', [roomId]);
  if(rooms.rowCount === 0){
    throw httpError(404, ' Rummen finns inte')
  }
  res.status(204).send();
};
