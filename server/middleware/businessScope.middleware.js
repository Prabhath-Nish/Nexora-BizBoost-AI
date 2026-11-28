import { Business } from '../models/Business.js';
import { AppError } from '../utils/AppError.js';

/**
 * Resolves the authenticated user's Business record from req.user._id.
 * Never trusts businessId from request body, query, or params.
 */
export async function requireBusiness(req, _res, next) {
  try {
    const business = await Business.findOne({ ownerId: req.user._id });
    if (!business) {
      return next(
        new AppError(
          'Business profile not found. Complete onboarding first.',
          404,
          'BUSINESS_NOT_FOUND'
        )
      );
    }
    req.business = business;
    return next();
  } catch (err) {
    return next(err);
  }
}
