import { z } from 'zod';

const COLOMBO_OFFSET_MS = 5.5 * 60 * 60 * 1000; // UTC+05:30 (Asia/Colombo)

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().trim().max(120).optional(),
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'from must be YYYY-MM-DD')
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'to must be YYYY-MM-DD')
    .optional(),
});

/**
 * Converts a YYYY-MM-DD date string in Asia/Colombo (UTC+05:30)
 * to a UTC Date representing either start-of-day or end-of-day.
 */
export function colomboDateBoundary(dateStr, endOfDay = false) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const utcMidnight = Date.UTC(y, m - 1, d, 0, 0, 0, 0);
  const colomboStartUtc = utcMidnight - COLOMBO_OFFSET_MS;
  if (!endOfDay) {
    return new Date(colomboStartUtc);
  }
  return new Date(colomboStartUtc + 24 * 60 * 60 * 1000 - 1);
}

export function buildDateRangeFilter(from, to) {
  if (!from && !to) return null;
  const filter = {};
  if (from) filter.$gte = colomboDateBoundary(from, false);
  if (to) filter.$lte = colomboDateBoundary(to, true);
  return filter;
}

export function buildPaginationMeta(page, limit, total) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
  };
}
