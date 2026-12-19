// socket.io-server för notiser. Kopplas till servern i server.ts.
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { parseCookie } from 'cookie';
import { Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { publishClient, subscribeClient } from './redis.js';
import { pool } from './database.js';

export const io = new Server({ transports: ['websocket'] });
const redisAdapter = createAdapter(publishClient, subscribeClient);
io.adapter(redisAdapter);
type nextStep = (error?: Error) => void;
const checkToken = async (socket: Socket, next: nextStep) => {
  const cookieHeader = socket.handshake.headers.cookie ?? '';
  const cookies = parseCookie(cookieHeader);
  const cookieToken = cookies.token;
  const authToken = socket.handshake.auth.token;
  const token = authToken ?? cookieToken;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) {
    return next(new Error('Du måste logga in'));
  }
  try {
    socket.data.user = jwt.verify(token, secret, { algorithms: ['HS256'] });
  } catch {
    return next(new Error('Du måste logga in'));
  }
  const userId: number = socket.data.user.id;
  const users = await pool.query('SELECT id FROM users WHERE id = $1', [
    userId,
  ]);
  if (users.rowCount === 0) {
    return next(new Error('Du måste logga in'));
  }
  next();
};

io.use(checkToken);
const joinRooms = (socket: Socket) => {
  const userId: number = socket.data.user.id;
  const role: string = socket.data.user.role;
  socket.join('user-' + userId);
  if (role === 'Admin') {
    socket.join('admins');
  }
};
io.on('connection', joinRooms);
