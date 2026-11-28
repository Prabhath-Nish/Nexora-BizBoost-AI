import { verifyFirebaseIdToken } from '../config/firebase.js';
import { findOrCreateFirebaseUser } from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';

export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    if (!token) {
      return next(new AppError('Authentication token is required', 401, 'UNAUTHORIZED'));
    }

    let decoded;
    try {
      decoded = await verifyFirebaseIdToken(token);
    } catch (err) {
      if (err?.code === 'auth/id-token-expired') {
        return next(new AppError('Authentication token has expired', 401, 'TOKEN_EXPIRED'));
      }
      if (err?.code === 'auth/id-token-revoked') {
        return next(new AppError('Authentication token has been revoked', 401, 'TOKEN_REVOKED'));
      }
      if (err?.code === 'FIREBASE_NOT_CONFIGURED') {
        return next(err);
      }
      return next(new AppError('Invalid authentication token', 401, 'INVALID_TOKEN'));
    }

    const user = await findOrCreateFirebaseUser(decoded);
    req.user = user;
    req.firebaseClaims = decoded;
    return next();
  } catch (err) {
    return next(err);
  }
}
