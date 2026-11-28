import { Business } from '../models/Business.js';
import { AppError } from '../utils/AppError.js';

export async function createBusinessForOwner(ownerId, payload) {
  const existing = await Business.findOne({ ownerId });
  if (existing) {
    throw new AppError(
      'A business profile already exists for this account',
      409,
      'BUSINESS_ALREADY_EXISTS'
    );
  }

  const business = await Business.create({
    ...payload,
    ownerId,
  });
  return business.toJSON();
}

export async function getBusinessByOwner(ownerId) {
  const business = await Business.findOne({ ownerId });
  if (!business) {
    throw new AppError('Business profile not found', 404, 'BUSINESS_NOT_FOUND');
  }
  return business.toJSON();
}

export async function updateBusinessByOwner(ownerId, payload) {
  const business = await Business.findOne({ ownerId });
  if (!business) {
    throw new AppError('Business profile not found', 404, 'BUSINESS_NOT_FOUND');
  }

  const { notificationPreferences, ...rest } = payload;
  Object.assign(business, rest);
  if (notificationPreferences) {
    business.notificationPreferences = {
      ...business.notificationPreferences?.toObject?.(),
      ...notificationPreferences,
    };
  }

  await business.save();
  return business.toJSON();
}
