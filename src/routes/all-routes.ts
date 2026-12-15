// Kopplar varje adress till sin route-fil.
import { Router } from 'express';
import roomRoutes from './room-routes.js';
import authRoutes from './auth-routes.js';
import bookingRoutes from './booking-routes.js';
import userRoutes from './user-routes.js'

const router = Router();

router.use('/rooms', roomRoutes);
router.use('/', authRoutes);
router.use('/bookings', bookingRoutes);
router.use('/users', userRoutes)

export default router;
