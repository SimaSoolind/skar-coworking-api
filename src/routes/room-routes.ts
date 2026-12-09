// ADRESSERNA FÖR RUM, GET, POST,PUT, DELETE /rooms.
// Säger bara VILKEN funktion som ska köras. Själva jobbet görs i room-controller.ts.
// hämtar routes från express
import { Router } from 'express';
import {
  getRooms,
  createRoom,
  updateRoom,
  deleteRoom,
} from '../controllers/room-controller.js';
import { authMiddleware } from '../middleware/auth-middleware.js';
import { adminMiddleware } from '../middleware/admin-middleware.js';
import { validateRoom } from '../middleware/validate.js';
// skapar en router för allt som berör rooms
const router = Router();

//get /rooms- visar getRooms
router.get('/', authMiddleware, getRooms);
router.post('/', authMiddleware, adminMiddleware, validateRoom, createRoom);
router.put('/:id', authMiddleware, adminMiddleware, validateRoom, updateRoom);
router.delete(
  '/:id',
  authMiddleware,
  adminMiddleware,
  deleteRoom
);
//skickar ut routern så att all-routes.ts kan använda den
export default router;
