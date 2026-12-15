// ADRESSERNA FÖR BOKNINGAR: GET, POST, PUT och DELETE /bookings.
// Säger bara VILKEN funktion som ska köras. Jobbet görs i booking-controller.ts.
import { Router } from 'express';
import {
  createBooking,
  getBookings,
  updateBooking,
} from '../controllers/booking-controller.js';
import { authMiddleware } from '../middleware/auth-middleware.js';
import { validateBooking } from '../middleware/validate.js';

const router = Router();
router.get('/', authMiddleware, getBookings);
router.post('/', authMiddleware, validateBooking, createBooking);
router.put('/:id', authMiddleware, validateBooking, updateBooking);
export default router;
