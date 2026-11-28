import { Router } from 'express';
import {
  createBusiness,
  getBusiness,
  updateBusiness,
} from '../controllers/business.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createBusinessSchema,
  updateBusinessSchema,
} from '../validators/business.validator.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate(createBusinessSchema), createBusiness);
router.get('/', requireBusiness, getBusiness);
router.put('/', requireBusiness, validate(updateBusinessSchema), updateBusiness);

export default router;
