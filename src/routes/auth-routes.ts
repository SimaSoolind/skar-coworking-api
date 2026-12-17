// Adresserna för konto och inloggning. Öppna för alla, ingen token behövs.
import { Router } from 'express';
import { register, login, getMe, logout } from '../controllers/auth-controller.js';
import { validateRegister, validateLogin } from '../middleware/validate.js';
import { authMiddleware } from '../middleware/auth-middleware.js';

const router = Router();
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/me', authMiddleware, getMe);
router.post('/logout', logout);
export default router;
