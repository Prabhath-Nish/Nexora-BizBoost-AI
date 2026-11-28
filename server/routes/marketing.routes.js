import { Router } from 'express';
import * as ctrl from '../controllers/marketing.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createPlanSchema,
  updatePlanSchema,
  updateTaskSchema,
  createDraftSchema,
  updateDraftSchema,
  createPromotionSchema,
  updatePromotionSchema,
  createReviewSchema,
  updateReviewSchema,
  listMarketingQuerySchema,
  generatePlanInputSchema,
  generateDraftInputSchema,
  generateReviewReplyInputSchema,
} from '../validators/marketing.validator.js';

const router = Router();

router.use(requireAuth, requireBusiness);

// Plans & Tasks
router.get('/plans', validate(listMarketingQuerySchema, 'query'), ctrl.listPlans);
router.post('/plans', validate(createPlanSchema), ctrl.createPlan);
router.post('/plans/generate', validate(generatePlanInputSchema), ctrl.generatePlan);
router.get('/plans/:id', ctrl.getPlan);
router.put('/plans/:id', validate(updatePlanSchema), ctrl.updatePlan);
router.delete('/plans/:id', ctrl.deletePlan);
router.patch('/plans/:planId/tasks/:taskId', validate(updateTaskSchema), ctrl.updateTask);
router.post('/plans/:planId/tasks/:taskId/regenerate', ctrl.regenerateTask);

// Content Drafts
router.get('/drafts', validate(listMarketingQuerySchema, 'query'), ctrl.listDrafts);
router.post('/drafts', validate(createDraftSchema), ctrl.createDraft);
router.post('/drafts/generate', validate(generateDraftInputSchema), ctrl.generateDraft);
router.get('/drafts/:id', ctrl.getDraft);
router.put('/drafts/:id', validate(updateDraftSchema), ctrl.updateDraft);
router.delete('/drafts/:id', ctrl.deleteDraft);

// Promotions
router.get('/promotions', validate(listMarketingQuerySchema, 'query'), ctrl.listPromotions);
router.post('/promotions', validate(createPromotionSchema), ctrl.createPromotion);
router.post('/promotions/suggest', ctrl.suggestPromotions);
router.get('/promotions/:id', ctrl.getPromotion);
router.put('/promotions/:id', validate(updatePromotionSchema), ctrl.updatePromotion);
router.patch('/promotions/:id/approve', ctrl.approvePromotion);
router.delete('/promotions/:id', ctrl.deletePromotion);

// Customer Reviews (manual entry/import)
router.get('/reviews', validate(listMarketingQuerySchema, 'query'), ctrl.listReviews);
router.post('/reviews', validate(createReviewSchema), ctrl.createReview);
router.post('/reviews/generate-reply', validate(generateReviewReplyInputSchema), ctrl.generateReviewReply);
router.get('/reviews/:id', ctrl.getReview);
router.put('/reviews/:id', validate(updateReviewSchema), ctrl.updateReview);
router.post('/reviews/:id/generate-reply', validate(generateReviewReplyInputSchema), ctrl.generateReviewReply);
router.delete('/reviews/:id', ctrl.deleteReview);

export default router;
