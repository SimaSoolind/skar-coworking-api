// Adresserna för rum.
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

const router = Router();

router.get('/', getRooms);
router.post('/', authMiddleware, adminMiddleware, validateRoom, createRoom);
router.put('/:id', authMiddleware, adminMiddleware, validateRoom, updateRoom);
router.delete(
  '/:id',
  authMiddleware,
  adminMiddleware,
  deleteRoom
);
export default router;
