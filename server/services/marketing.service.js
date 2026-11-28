import { MarketingPlan } from '../models/MarketingPlan.js';
import { MarketingContentDraft } from '../models/MarketingContentDraft.js';
import { Promotion } from '../models/Promotion.js';
import { CustomerReview } from '../models/CustomerReview.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta, colomboDateBoundary } from '../utils/queryParams.js';

function parseDate(dateInput, endOfDay = false) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return colomboDateBoundary(dateInput, endOfDay);
  }
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    throw new AppError('Invalid date format', 400, 'INVALID_DATE');
  }
  return d;
}

export function calculatePromoPriceMinor(originalPriceMinor, discountPercent) {
  return Math.round(originalPriceMinor * (1 - discountPercent / 100));
}

/* ==================== MARKETING PLANS ==================== */

export async function listPlans(businessId, query) {
  const filter = { businessId };
  if (query.language) filter.language = query.language;
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    MarketingPlan.find(filter).sort({ weekStarting: -1 }).skip(skip).limit(query.limit),
    MarketingPlan.countDocuments(filter),
  ]);

  return {
    items: items.map((p) => p.toJSON()),
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function createPlan(businessId, payload) {
  const tasks = payload.tasks.map((t) => ({
    ...t,
    completedAt: t.status === 'COMPLETED' ? new Date() : null,
  }));

  const plan = await MarketingPlan.create({
    businessId,
    weekStarting: parseDate(payload.weekStarting),
    weekTheme: payload.weekTheme,
    language: payload.language,
    tasks,
  });

  return plan.toJSON();
}

export async function getPlanById(businessId, planId) {
  const plan = await MarketingPlan.findOne({ _id: planId, businessId });
  if (!plan) {
    throw new AppError('Marketing plan not found', 404, 'MARKETING_PLAN_NOT_FOUND');
  }
  return plan.toJSON();
}

export async function updatePlan(businessId, planId, payload) {
  const plan = await MarketingPlan.findOne({ _id: planId, businessId });
  if (!plan) {
    throw new AppError('Marketing plan not found', 404, 'MARKETING_PLAN_NOT_FOUND');
  }

  if (payload.weekStarting) {
    plan.weekStarting = parseDate(payload.weekStarting);
  }
  if (payload.weekTheme !== undefined) plan.weekTheme = payload.weekTheme;
  if (payload.language !== undefined) plan.language = payload.language;
  if (payload.tasks !== undefined) {
    plan.tasks = payload.tasks.map((t) => ({
      ...t,
      completedAt: t.status === 'COMPLETED' ? new Date() : null,
    }));
  }

  await plan.save();
  return plan.toJSON();
}

export async function deletePlan(businessId, planId) {
  const plan = await MarketingPlan.findOne({ _id: planId, businessId });
  if (!plan) {
    throw new AppError('Marketing plan not found', 404, 'MARKETING_PLAN_NOT_FOUND');
  }
  await MarketingPlan.deleteOne({ _id: planId, businessId });
  return { deleted: true, planId };
}

export async function updatePlanTask(businessId, planId, taskId, payload) {
  const plan = await MarketingPlan.findOne({ _id: planId, businessId });
  if (!plan) {
    throw new AppError('Marketing plan not found', 404, 'MARKETING_PLAN_NOT_FOUND');
  }

  const task = plan.tasks.find((t) => String(t.taskId) === String(taskId));
  if (!task) {
    throw new AppError('Marketing task not found', 404, 'MARKETING_TASK_NOT_FOUND');
  }

  Object.assign(task, payload);
  if (payload.status === 'COMPLETED') {
    task.completedAt = new Date();
  } else if (payload.status === 'PENDING') {
    task.completedAt = null;
  }

  await plan.save();
  return { plan: plan.toJSON(), task };
}

/* ==================== CONTENT DRAFTS ==================== */

export async function listDrafts(businessId, query) {
  const filter = { businessId };
  if (query.language) filter.language = query.language;
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    MarketingContentDraft.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
    MarketingContentDraft.countDocuments(filter),
  ]);

  return {
    items: items.map((d) => d.toJSON()),
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function createDraft(businessId, userId, payload) {
  const draft = await MarketingContentDraft.create({
    ...payload,
    businessId,
    createdBy: userId,
  });
  return draft.toJSON();
}

export async function getDraftById(businessId, draftId) {
  const draft = await MarketingContentDraft.findOne({ _id: draftId, businessId });
  if (!draft) {
    throw new AppError('Content draft not found', 404, 'DRAFT_NOT_FOUND');
  }
  return draft.toJSON();
}

export async function updateDraft(businessId, draftId, payload) {
  const draft = await MarketingContentDraft.findOne({ _id: draftId, businessId });
  if (!draft) {
    throw new AppError('Content draft not found', 404, 'DRAFT_NOT_FOUND');
  }
  Object.assign(draft, payload);
  await draft.save();
  return draft.toJSON();
}

export async function deleteDraft(businessId, draftId) {
  const draft = await MarketingContentDraft.findOne({ _id: draftId, businessId });
  if (!draft) {
    throw new AppError('Content draft not found', 404, 'DRAFT_NOT_FOUND');
  }
  await MarketingContentDraft.deleteOne({ _id: draftId, businessId });
  return { deleted: true, draftId };
}

/* ==================== PROMOTIONS ==================== */

async function verifyOwnedProductIfProvided(businessId, productId) {
  if (!productId) return null;
  const product = await Product.findOne({ _id: productId, businessId, isArchived: false });
  if (!product) {
    throw new AppError(
      'Referenced product does not belong to this business',
      404,
      'PRODUCT_NOT_FOUND'
    );
  }
  return product;
}

export async function listPromotions(businessId, query) {
  const filter = { businessId };
  if (query.status) filter.status = query.status;
  if (query.source) filter.source = query.source;
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Promotion.find(filter).sort({ startDate: -1 }).skip(skip).limit(query.limit),
    Promotion.countDocuments(filter),
  ]);

  return {
    items: items.map((p) => p.toJSON()),
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function createPromotion(businessId, payload) {
  await verifyOwnedProductIfProvided(businessId, payload.productId);

  const startDate = parseDate(payload.startDate, false);
  const endDate = parseDate(payload.endDate, true);
  if (endDate < startDate) {
    throw new AppError('endDate must be on or after startDate', 400, 'INVALID_DATE_RANGE');
  }

  const promoPriceMinor = calculatePromoPriceMinor(
    payload.originalPriceMinor,
    payload.discountPercent
  );

  const promotion = await Promotion.create({
    ...payload,
    businessId,
    productId: payload.productId || null,
    promoPriceMinor,
    startDate,
    endDate,
    approvedAt: payload.source === 'Owner Approved' ? new Date() : null,
  });

  return promotion.toJSON();
}

export async function getPromotionById(businessId, promoId) {
  const promo = await Promotion.findOne({ _id: promoId, businessId });
  if (!promo) {
    throw new AppError('Promotion not found', 404, 'PROMOTION_NOT_FOUND');
  }
  return promo.toJSON();
}

export async function updatePromotion(businessId, promoId, payload) {
  const promo = await Promotion.findOne({ _id: promoId, businessId });
  if (!promo) {
    throw new AppError('Promotion not found', 404, 'PROMOTION_NOT_FOUND');
  }

  if (payload.productId !== undefined) {
    await verifyOwnedProductIfProvided(businessId, payload.productId);
  }

  const nextStart = payload.startDate ? parseDate(payload.startDate, false) : promo.startDate;
  const nextEnd = payload.endDate ? parseDate(payload.endDate, true) : promo.endDate;
  if (nextEnd < nextStart) {
    throw new AppError('endDate must be on or after startDate', 400, 'INVALID_DATE_RANGE');
  }

  const { startDate: _s, endDate: _e, ...rest } = payload;
  Object.assign(promo, rest);
  promo.startDate = nextStart;
  promo.endDate = nextEnd;
  promo.promoPriceMinor = calculatePromoPriceMinor(
    promo.originalPriceMinor,
    promo.discountPercent
  );

  if (payload.source === 'Owner Approved' && !promo.approvedAt) {
    promo.approvedAt = new Date();
  }

  await promo.save();
  return promo.toJSON();
}

export async function approvePromotion(businessId, promoId) {
  const promo = await Promotion.findOne({ _id: promoId, businessId });
  if (!promo) {
    throw new AppError('Promotion not found', 404, 'PROMOTION_NOT_FOUND');
  }
  promo.source = 'Owner Approved';
  promo.approvedAt = new Date();
  await promo.save();
  return promo.toJSON();
}

export async function deletePromotion(businessId, promoId) {
  const promo = await Promotion.findOne({ _id: promoId, businessId });
  if (!promo) {
    throw new AppError('Promotion not found', 404, 'PROMOTION_NOT_FOUND');
  }
  await Promotion.deleteOne({ _id: promoId, businessId });
  return { deleted: true, promotionId: promoId };
}

/* ==================== CUSTOMER REVIEWS ==================== */

export async function listReviews(businessId, query) {
  const filter = { businessId };
  if (query.status) filter.status = query.status;
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    CustomerReview.find(filter).sort({ reviewDate: -1 }).skip(skip).limit(query.limit),
    CustomerReview.countDocuments(filter),
  ]);

  return {
    items: items.map((r) => r.toJSON()),
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function createReview(businessId, payload) {
  const review = await CustomerReview.create({
    ...payload,
    businessId,
    reviewDate: parseDate(payload.reviewDate),
    repliedAt: payload.status === 'Replied' ? new Date() : null,
  });
  return review.toJSON();
}

export async function getReviewById(businessId, reviewId) {
  const review = await CustomerReview.findOne({ _id: reviewId, businessId });
  if (!review) {
    throw new AppError('Customer review not found', 404, 'REVIEW_NOT_FOUND');
  }
  return review.toJSON();
}

export async function updateReview(businessId, reviewId, payload) {
  const review = await CustomerReview.findOne({ _id: reviewId, businessId });
  if (!review) {
    throw new AppError('Customer review not found', 404, 'REVIEW_NOT_FOUND');
  }

  if (payload.reviewDate) {
    review.reviewDate = parseDate(payload.reviewDate);
  }
  const { reviewDate: _r, ...rest } = payload;
  Object.assign(review, rest);

  if (payload.status === 'Replied') {
    review.repliedAt = new Date();
  } else if (payload.status === 'Pending') {
    review.repliedAt = null;
  }

  await review.save();
  return review.toJSON();
}

export async function deleteReview(businessId, reviewId) {
  const review = await CustomerReview.findOne({ _id: reviewId, businessId });
  if (!review) {
    throw new AppError('Customer review not found', 404, 'REVIEW_NOT_FOUND');
  }
  await CustomerReview.deleteOne({ _id: reviewId, businessId });
  return { deleted: true, reviewId };
}
