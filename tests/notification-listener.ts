// Lyssnar på notiser. Kör: npx tsx tests/notification-listener.ts admin Hemligt123
import { io } from 'socket.io-client';
import { parseSetCookie } from 'cookie';

const baseUrl = 'http://localhost:3000';
const username = process.argv[2];
const password = process.argv[3];

const loginResponse = await fetch(baseUrl + '/api/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: username, password: password }),
});
const setCookieLine: string = loginResponse.headers.getSetCookie()[0] ?? '';

const tokenCookie = parseSetCookie(setCookieLine);
const token: string | undefined = tokenCookie.value;

const socket = io(baseUrl, {
  auth: { token: token },
  transports: ['websocket'],
});

const showConnected = () => {
  console.log('Inloggad som', username, '. Väntar på notiser...');
};

const showConnectError = (error: Error) => {
  console.log('Fick inte koppla upp:', error.message);
};

const showNotification = (
  notificationName: string,
  notificationData: unknown
) => {
  console.log('Notis:', notificationName, JSON.stringify(notificationData));
};

socket.on('connect', showConnected);
socket.on('connect_error', showConnectError);
socket.onAny(showNotification);
