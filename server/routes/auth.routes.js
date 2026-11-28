import { Router } from 'express';
import { me, logout } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/me', requireAuth, me);
router.post('/logout', authLimiter, requireAuth, logout);

export default router;
