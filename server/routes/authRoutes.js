import { Router } from 'express';
import { getMe, login, register, updateProfile } from '../controllers/authController.js';
import protect from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import {
  loginValidators,
  profileValidators,
  registerValidators,
} from '../middleware/validators.js';

const router = Router();

router.post('/register', registerValidators, validate, register);
router.post('/login', loginValidators, validate, login);
router.get('/me', protect, getMe);
router.put('/profile', protect, profileValidators, validate, updateProfile);

export default router;
