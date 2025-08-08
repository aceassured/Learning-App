import { Router } from 'express';
import { checkUser, registerUser } from '../controllers/userController';

const router = Router();

// POST /api/auth/check - Check if user exists
router.post('/check', checkUser);

// POST /api/auth/register - Register new user
router.post('/register', registerUser);

export default router;
