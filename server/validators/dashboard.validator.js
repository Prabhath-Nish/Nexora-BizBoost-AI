import { z } from 'zod';

export const dashboardDateQuerySchema = z.object({
  range: z
    .enum(['today', 'last7days', 'last30days', 'thisMonth', 'custom'])
    .default('thisMonth'),
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'from must be YYYY-MM-DD')
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'to must be YYYY-MM-DD')
    .optional(),
});
