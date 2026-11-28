import { Router } from 'express';
import {
  overview,
  financialSummary,
  inventorySummary,
  marketingSummary,
} from '../controllers/dashboard.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { dashboardDateQuerySchema } from '../validators/dashboard.validator.js';

const router = Router();

router.use(requireAuth, requireBusiness);

router.get('/', validate(dashboardDateQuerySchema, 'query'), overview);
router.get('/financial-summary', validate(dashboardDateQuerySchema, 'query'), financialSummary);
router.get('/inventory-summary', inventorySummary);
router.get('/marketing-summary', marketingSummary);

export default router;
