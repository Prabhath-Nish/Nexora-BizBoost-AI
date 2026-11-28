import { getMeWithBusiness, logoutFirebaseSession } from '../services/auth.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function me(req, res, next) {
  try {
    const result = await getMeWithBusiness(req.user);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const result = await logoutFirebaseSession(req.user?.firebaseUid);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}
