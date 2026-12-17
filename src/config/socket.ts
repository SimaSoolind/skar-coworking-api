// socket.io-server för notiser. Kopplas till servern i server.ts.
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { Socket } from 'socket.io';

export const io = new Server();
type nextStep = (error?: Error) => void;
const checkToken = (socket: Socket, next: nextStep) => {
  const token = socket.handshake.auth.token;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) {
    return next(new Error('Du måste logga in'));
  }
  try {
    socket.data.user = jwt.verify(token, secret, { algorithms: ['HS256'] });
    next();
  } catch {
    next(new Error('Du måste logga in'));
  }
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
