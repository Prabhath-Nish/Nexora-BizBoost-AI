import { z } from 'zod';
import { listQuerySchema } from '../utils/queryParams.js';

export const listNotificationsQuerySchema = listQuerySchema.extend({
  type: z.enum(['LOW_STOCK', 'OUT_OF_STOCK', 'MARKETING', 'FINANCE', 'SUMMARY']).optional(),
  severity: z.enum(['Critical', 'Warning', 'Info']).optional(),
  isRead: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  isResolved: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const markReadBodySchema = z
  .object({
    isRead: z.boolean().default(true),
  })
  .default({ isRead: true });
