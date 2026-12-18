import { Router } from 'express';
import {
  registerController,
  loginController,
  logoutController,
  meController,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/register', registerController);
router.post('/login', loginController);
router.post('/logout', logoutController);
router.get('/me', requireAuth, meController);

export default router;
