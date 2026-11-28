import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(
    res,
    404,
    'NOT_FOUND',
    `Route not found: ${req.method} ${req.originalUrl}`
  );
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      'Validation failed',
      err.flatten().fieldErrors
    );
  }

  if (err?.name === 'ValidationError') {
    const details = Object.fromEntries(
      Object.entries(err.errors || {}).map(([k, v]) => [k, [v.message]])
    );
    return sendError(res, 400, 'VALIDATION_ERROR', 'Database validation failed', details);
  }

  if (err?.name === 'CastError') {
    return sendError(res, 400, 'INVALID_ID', `Invalid identifier for ${err.path}`);
  }

  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    return sendError(
      res,
      409,
      'DUPLICATE_RESOURCE',
      `Duplicate value for ${fields.join(', ') || 'resource'}`
    );
  }

  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message =
    err.isOperational || env.NODE_ENV !== 'production'
      ? err.message
      : 'Something went wrong. Please try again.';

  if (statusCode >= 500 && env.NODE_ENV !== 'test') {
    console.error('[ServerError]', err);
  }

  return sendError(res, statusCode, code, message, err.details || null);
}
