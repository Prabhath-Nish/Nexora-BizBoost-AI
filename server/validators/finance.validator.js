import { z } from 'zod';
import { listQuerySchema } from '../utils/queryParams.js';

const paymentMethodEnum = z.enum(['Cash', 'Card', 'Bank Transfer', 'Mobile Wallet', 'Other']);

export const createTransactionSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().trim().min(1, 'Category is required').max(80),
  amountMinor: z.number().int().positive('amountMinor must be greater than 0'),
  amountPaidMinor: z.number().int().min(0).optional(),
  paymentMethod: paymentMethodEnum.default('Cash'),
  transactionDate: z.string().min(1, 'transactionDate is required'),
  description: z.string().trim().min(1, 'Description is required').max(240),
  notes: z.string().trim().max(500).optional().default(''),
});

export const updateTransactionSchema = z
  .object({
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().trim().min(1).max(80).optional(),
    amountMinor: z.number().int().positive().optional(),
    paymentMethod: paymentMethodEnum.optional(),
    transactionDate: z.string().min(1).optional(),
    description: z.string().trim().min(1).max(240).optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .strict();

export const recordPaymentSchema = z.object({
  amountMinor: z.number().int().positive('Payment amount must be greater than 0'),
  paymentMethod: paymentMethodEnum.default('Cash'),
  paymentDate: z.string().optional(),
});

export const listTransactionsQuerySchema = listQuerySchema.extend({
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  paymentStatus: z.enum(['PAID', 'UNPAID', 'PARTIAL']).optional(),
  category: z.string().trim().optional(),
});

export const financeSummaryQuerySchema = z.object({
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'from must be YYYY-MM-DD')
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'to must be YYYY-MM-DD')
    .optional(),
});

export const financeReportsQuerySchema = financeSummaryQuerySchema.extend({
  period: z.enum(['daily', 'weekly', 'monthly', 'custom']).default('monthly'),
  format: z.enum(['json', 'csv']).default('json'),
});
