import { Router } from 'express';
import { summary, reports } from '../controllers/finance.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  financeSummaryQuerySchema,
  financeReportsQuerySchema,
} from '../validators/finance.validator.js';

const router = Router();

router.use(requireAuth, requireBusiness);

router.get('/summary', validate(financeSummaryQuerySchema, 'query'), summary);
router.get('/reports', validate(financeReportsQuerySchema, 'query'), reports);

export default router;
