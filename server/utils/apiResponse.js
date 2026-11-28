export function sendSuccess(res, data = null, meta = null, statusCode = 200) {
  const payload = { success: true, data };
  if (meta) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

export function sendError(
  res,
  statusCode = 500,
  code = 'INTERNAL_ERROR',
  message = 'Something went wrong. Please try again.',
  details = null
) {
  const error = { code, message };
  if (details) {
    error.details = details;
  }
  return res.status(statusCode).json({ success: false, error });
}
