import { Router } from 'express';
import {
  financialAnalytics,
  inventoryAnalytics,
  marketingAnalytics,
} from '../controllers/dashboard.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { dashboardDateQuerySchema } from '../validators/dashboard.validator.js';

const router = Router();

router.use(requireAuth, requireBusiness);

router.get('/financial', validate(dashboardDateQuerySchema, 'query'), financialAnalytics);
router.get('/inventory', inventoryAnalytics);
router.get('/marketing', marketingAnalytics);

export default router;
