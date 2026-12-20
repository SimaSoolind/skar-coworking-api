// Kopplar upp mot src/config/socket.ts. Webbläsaren skickar cookien själv
import { io } from 'socket.io-client'

// Bara websocket, som src/config/socket.ts kräver. Ingen token här
export const connectSocket = () => {
  const socket = io({
    path: '/socket.io',
    transports: ['websocket'],
    withCredentials: true,
  })
  return socket
}
