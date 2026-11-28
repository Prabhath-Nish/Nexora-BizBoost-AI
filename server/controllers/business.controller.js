import {
  createBusinessForOwner,
  getBusinessByOwner,
  updateBusinessByOwner,
} from '../services/business.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function createBusiness(req, res, next) {
  try {
    const business = await createBusinessForOwner(req.user._id, req.body);
    return sendSuccess(res, { business }, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getBusiness(req, res, next) {
  try {
    const business = await getBusinessByOwner(req.user._id);
    return sendSuccess(res, { business });
  } catch (err) {
    return next(err);
  }
}

export async function updateBusiness(req, res, next) {
  try {
    const business = await updateBusinessByOwner(req.user._id, req.body);
    return sendSuccess(res, { business });
  } catch (err) {
    return next(err);
  }
}
