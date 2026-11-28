import { z } from 'zod';
import { listQuerySchema } from '../utils/queryParams.js';

export const adminListQuerySchema = listQuerySchema.extend({
  role: z.enum(['OWNER', 'STAFF', 'ADMIN']).optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const updateAdminUserSchema = z
  .object({
    isActive: z.boolean().optional(),
    role: z.enum(['OWNER', 'STAFF', 'ADMIN']).optional(),
  })
  .refine((d) => d.isActive !== undefined || d.role !== undefined, {
    message: 'Provide isActive or role to update',
  });
