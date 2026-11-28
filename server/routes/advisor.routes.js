import { Router } from 'express';
import { list, generate, getOne, update } from '../controllers/advisor.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  listRecommendationsQuerySchema,
  updateRecommendationSchema,
} from '../validators/advisor.validator.js';

const router = Router();

router.use(requireAuth, requireBusiness);

router.get('/recommendations', validate(listRecommendationsQuerySchema, 'query'), list);
router.post('/generate', generate);
router.get('/recommendations/:id', getOne);
router.patch('/recommendations/:id', validate(updateRecommendationSchema), update);

export default router;
