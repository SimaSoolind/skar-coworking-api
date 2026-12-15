// ADRESSERNA FÖR BOKNINGAR: GET, POST, PUT och DELETE /bookings.
import { Router } from 'express';
import {
  createBooking,
  getBookings,
  updateBooking,
  deleteBooking,
} from '../controllers/booking-controller.js';
import { authMiddleware } from '../middleware/auth-middleware.js';
import { validateBooking } from '../middleware/validate.js';

const router = Router();
router.get('/', authMiddleware, getBookings);
router.post('/', authMiddleware, validateBooking, createBooking);
router.put('/:id', authMiddleware, validateBooking, updateBooking);
router.delete('/:id', authMiddleware, deleteBooking);
export default router;
