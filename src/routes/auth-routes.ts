// Adresserna för konto och inloggning. Öppna för alla, ingen token behövs.
import { Router } from 'express';
import { register, login } from '../controllers/auth-controller.js';
import { validateRegister, validateLogin } from '../middleware/validate.js';

const router = Router();
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
export default router;
