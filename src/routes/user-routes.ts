import { Router } from 'express';
import { getUsers } from '../controllers/user-controller.js';
import { authMiddleware } from '../middleware/auth-middleware.js';
import { adminMiddleware } from '../middleware/admin-middleware.js';

const router = Router();

router.get('/', authMiddleware, adminMiddleware, getUsers);

export default router;
