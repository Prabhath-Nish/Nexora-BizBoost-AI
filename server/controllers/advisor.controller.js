import {
  listRecommendations,
  generateRecommendations,
  getRecommendationById,
  updateRecommendationStatus,
} from '../services/advisor.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function list(req, res, next) {
  try {
    const result = await listRecommendations(req.business._id, req.query);
    return sendSuccess(res, { items: result.items }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function generate(req, res, next) {
  try {
    const result = await generateRecommendations(req.business);
    return sendSuccess(res, result, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const recommendation = await getRecommendationById(req.business._id, req.params.id);
    return sendSuccess(res, { recommendation });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const recommendation = await updateRecommendationStatus(
      req.business._id,
      req.params.id,
      req.body
    );
    return sendSuccess(res, { recommendation });
  } catch (err) {
    return next(err);
  }
}
