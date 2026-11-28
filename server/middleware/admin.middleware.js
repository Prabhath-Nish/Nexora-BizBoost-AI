import { AppError } from '../utils/AppError.js';

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return next(
      new AppError('Administrator access is required', 403, 'FORBIDDEN_ADMIN_ONLY')
    );
  }
  return next();
}
