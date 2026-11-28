import { Router } from 'express';
import { alerts, history } from '../controllers/inventory.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { stockHistoryQuerySchema } from '../validators/inventory.validator.js';

const router = Router();

router.use(requireAuth, requireBusiness);

router.get('/alerts', alerts);
router.get('/history', validate(stockHistoryQuerySchema, 'query'), history);

export default router;
