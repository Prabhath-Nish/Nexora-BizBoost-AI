import * as marketingService from '../services/marketing.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listPlans(req, res, next) {
  try {
    const result = await marketingService.listPlans(req.business._id, req.query);
    return sendSuccess(res, { items: result.items }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function createPlan(req, res, next) {
  try {
    const plan = await marketingService.createPlan(req.business._id, req.body);
    return sendSuccess(res, { plan }, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getPlan(req, res, next) {
  try {
    const plan = await marketingService.getPlanById(req.business._id, req.params.id);
    return sendSuccess(res, { plan });
  } catch (err) {
    return next(err);
  }
}

export async function updatePlan(req, res, next) {
  try {
    const plan = await marketingService.updatePlan(req.business._id, req.params.id, req.body);
    return sendSuccess(res, { plan });
  } catch (err) {
    return next(err);
  }
}

export async function deletePlan(req, res, next) {
  try {
    const result = await marketingService.deletePlan(req.business._id, req.params.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const result = await marketingService.updatePlanTask(
      req.business._id,
      req.params.planId,
      req.params.taskId,
      req.body
    );
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function listDrafts(req, res, next) {
  try {
    const result = await marketingService.listDrafts(req.business._id, req.query);
    return sendSuccess(res, { items: result.items }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function createDraft(req, res, next) {
  try {
    const draft = await marketingService.createDraft(req.business._id, req.user._id, req.body);
    return sendSuccess(res, { draft }, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getDraft(req, res, next) {
  try {
    const draft = await marketingService.getDraftById(req.business._id, req.params.id);
    return sendSuccess(res, { draft });
  } catch (err) {
    return next(err);
  }
}

export async function updateDraft(req, res, next) {
  try {
    const draft = await marketingService.updateDraft(req.business._id, req.params.id, req.body);
    return sendSuccess(res, { draft });
  } catch (err) {
    return next(err);
  }
}

export async function deleteDraft(req, res, next) {
  try {
    const result = await marketingService.deleteDraft(req.business._id, req.params.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function listPromotions(req, res, next) {
  try {
    const result = await marketingService.listPromotions(req.business._id, req.query);
    return sendSuccess(res, { items: result.items }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function createPromotion(req, res, next) {
  try {
    const promotion = await marketingService.createPromotion(req.business._id, req.body);
    return sendSuccess(res, { promotion }, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getPromotion(req, res, next) {
  try {
    const promotion = await marketingService.getPromotionById(req.business._id, req.params.id);
    return sendSuccess(res, { promotion });
  } catch (err) {
    return next(err);
  }
}

export async function updatePromotion(req, res, next) {
  try {
    const promotion = await marketingService.updatePromotion(
      req.business._id,
      req.params.id,
      req.body
    );
    return sendSuccess(res, { promotion });
  } catch (err) {
    return next(err);
  }
}

export async function approvePromotion(req, res, next) {
  try {
    const promotion = await marketingService.approvePromotion(req.business._id, req.params.id);
    return sendSuccess(res, { promotion });
  } catch (err) {
    return next(err);
  }
}

export async function deletePromotion(req, res, next) {
  try {
    const result = await marketingService.deletePromotion(req.business._id, req.params.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function listReviews(req, res, next) {
  try {
    const result = await marketingService.listReviews(req.business._id, req.query);
    return sendSuccess(res, { items: result.items }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function createReview(req, res, next) {
  try {
    const review = await marketingService.createReview(req.business._id, req.body);
    return sendSuccess(res, { review }, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getReview(req, res, next) {
  try {
    const review = await marketingService.getReviewById(req.business._id, req.params.id);
    return sendSuccess(res, { review });
  } catch (err) {
    return next(err);
  }
}

export async function updateReview(req, res, next) {
  try {
    const review = await marketingService.updateReview(req.business._id, req.params.id, req.body);
    return sendSuccess(res, { review });
  } catch (err) {
    return next(err);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const result = await marketingService.deleteReview(req.business._id, req.params.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function generatePlan(req, res, next) {
  try {
    const result = await marketingService.generateWeeklyPlanAI(req.business, req.body);
    return sendSuccess(res, result, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function regenerateTask(req, res, next) {
  try {
    const result = await marketingService.regenerateSingleTaskAI(
      req.business,
      req.params.planId,
      req.params.taskId
    );
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function generateDraft(req, res, next) {
  try {
    const result = await marketingService.generateContentDraftAI(req.business, req.body);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function generateReviewReply(req, res, next) {
  try {
    const result = await marketingService.generateReviewReplyAI(
      req.business,
      req.params.id || null,
      req.body
    );
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function suggestPromotions(req, res, next) {
  try {
    const result = await marketingService.suggestPromotionsAI(req.business);
    return sendSuccess(res, result, null, 201);
  } catch (err) {
    return next(err);
  }
}
