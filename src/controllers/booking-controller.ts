// Kontrollerar krockar (409), bara ägaren eller admin får ändra (403), och svarar med res.status
import type { Request, Response } from 'express';
import { pool } from '../config/database.js';
import type { Booking } from '../models/booking.js';
import { httpError } from '../utils/http-error.js';

export const createBooking = async (req: Request, res: Response) => {
  const userId: number = res.locals.user.id;
  const roomId: number = req.body.room_id;
  const start_time: string = req.body.start_time;
  const end_time: string = req.body.end_time;
  const rooms = await pool.query('SELECT id FROM rooms WHERE id = $1', [
    roomId,
  ]);
  if (rooms.rowCount === 0) {
    throw httpError(404, 'Rummet finns inte');
  }
  const overlapping = await pool.query(
    'SELECT id FROM bookings WHERE room_id = $1 AND start_time < $3 AND end_time > $2',
    [roomId, start_time, end_time]
  );
  if (overlapping.rowCount !== 0) {
    throw httpError(409, 'Rummet är redan bokad');
  }
  const bookings = await pool.query(
    'INSERT INTO bookings (user_id, room_id, start_time, end_time) VALUES ($1, $2, $3, $4) RETURNING id, user_id, room_id, start_time, end_time',
    [userId, roomId, start_time, end_time]
  );
  const booking: Booking = bookings.rows[0];
  res.status(201).json(booking);
};

export const getBookings = async (req: Request, res: Response) => {
  const userId: number = res.locals.user.id;
  const role: string = res.locals.user.role;
  if (role === 'Admin') {
    const allBookings = await pool.query(
      'SELECT id, user_id, room_id, start_time, end_time FROM bookings ORDER BY start_time'
    );
    const allBookingList: Booking[] = allBookings.rows;
    return res.json(allBookingList);
  }
  const bookings = await pool.query(
    'SELECT id, user_id, room_id, start_time,end_time FROM bookings WHERE user_id = $1 ORDER BY start_time',
    [userId]
  );
  const bookingList: Booking[] = bookings.rows;
  res.json(bookingList);
};
export const updateBooking = async (req: Request, res: Response) => {
  const bookingId = Number(req.params.id);
  if (!Number.isInteger(bookingId)) {
    throw httpError(400, 'Ogiltig id');
  }
  const existing = await pool.query(
    'SELECT user_id FROM bookings WHERE id = $1',
    [bookingId]
  );
  if (existing.rowCount === 0) {
    throw httpError(404, 'Bookingen finns inte');
  }
  const userId: number = res.locals.user.id;
  const role: string = res.locals.user.role;
  const ownerId: number = existing.rows[0].user_id;
  const isOwner = ownerId === userId;
  const isAdmin = role === 'Admin';
  if (!isOwner && !isAdmin) {
    throw httpError(403, ' Du får endast ändra dina egna bokningar');
  }
  const roomId: number = req.body.room_id;
  const startTime: string = req.body.start_time;
  const endTime: string = req.body.end_time;
  const rooms = await pool.query('SELECT id FROM rooms WHERE id = $1', [
    roomId,
  ]);
  if (rooms.rowCount === 0) {
    throw httpError(404, 'Rummet finns inte');
  }
  const conflicts = await pool.query(
    'SELECT id FROM bookings WHERE room_id = $1 AND start_time < $3 AND end_time > $2 AND id <> $4',
    [roomId, startTime, endTime, bookingId]
  );
  if (conflicts.rowCount !== 0) {
    throw httpError(409, 'Rommen är redan bokad den tiden');
  }
  const bookings = await pool.query(
    'UPDATE bookings SET room_id = $1, start_time = $2, end_time = $3 WHERE id = $4 RETURNING id, user_id, room_id, start_time, end_time',
    [roomId, startTime, endTime, bookingId]
  );
  const booking: Booking = bookings.rows[0];
  res.json(booking);
};

export const deleteBooking = async (req: Request, res: Response) => {
  const bookingId = Number(req.params.id);
  if (!Number.isInteger(bookingId)) {
    throw httpError(400, 'Ogiltig id');
  }
  const existing = await pool.query(
    'SELECT user_id FROM bookings WHERE id = $1',
    [bookingId]
  );
  if (existing.rowCount === 0) {
    throw httpError(404, 'Bookingen finns inte');
  }
  const userId: number = res.locals.user.id;
  const role: string = res.locals.user.role;
  const ownerId: number = existing.rows[0].user_id;
  const isOwner = ownerId === userId;
  const isAdmin = role === 'Admin';
  if (!isOwner && !isAdmin) {
    throw httpError(403, 'Du får endast ta bort dina egna bokningar');
  }
  await pool.query('DELETE FROM bookings WHERE id = $1', [bookingId]);
  res.status(204).send();
};
