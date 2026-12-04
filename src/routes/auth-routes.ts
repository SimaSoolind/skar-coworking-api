// ADRESSERNA FÖR INLOGGNING: POST /register och POST /login. (F6)
// Säger bara VILKEN funktion som ska köras. Jobbet görs i auth-controller.ts.
import { Router } from 'express';
import { register, login } from '../controllers/auth-controller.js';
import { validateRegister, validateLogin } from '../middleware/validate.js';

const router = Router();
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
export default router;
