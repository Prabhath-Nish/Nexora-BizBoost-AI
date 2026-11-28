import { z } from 'zod';
import { listQuerySchema } from '../utils/queryParams.js';

export const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(140),
  category: z.string().trim().min(1, 'Category is required').max(80),
  SKU: z.string().trim().min(1, 'SKU is required').max(60).toUpperCase(),
  unit: z.string().trim().min(1).max(30).default('pcs'),
  purchasePriceMinor: z.number().int().min(0),
  sellingPriceMinor: z.number().int().min(0),
  quantity: z.number().min(0).default(0),
  minimumStock: z.number().min(0).default(0),
  targetStock: z.number().min(0).default(0),
  description: z.string().trim().max(500).optional().default(''),
});

// Explicitly disallow direct quantity edits via PUT /api/products/:id
export const updateProductSchema = z
  .object({
    name: z.string().trim().min(1).max(140).optional(),
    category: z.string().trim().min(1).max(80).optional(),
    SKU: z.string().trim().min(1).max(60).toUpperCase().optional(),
    unit: z.string().trim().min(1).max(30).optional(),
    purchasePriceMinor: z.number().int().min(0).optional(),
    sellingPriceMinor: z.number().int().min(0).optional(),
    minimumStock: z.number().min(0).optional(),
    targetStock: z.number().min(0).optional(),
    description: z.string().trim().max(500).optional(),
  })
  .strict();

export const listProductsQuerySchema = listQuerySchema.extend({
  category: z.string().trim().optional(),
  stockStatus: z.enum(['All', 'In Stock', 'Low Stock', 'Out of Stock']).default('All'),
  includeArchived: z.coerce.boolean().default(false),
});

export const stockMovementSchema = z.object({
  type: z.enum(['IN', 'OUT', 'ADJUSTMENT']),
  quantity: z.number().positive('Quantity must be greater than 0'),
  direction: z.enum(['IN', 'OUT']).optional(),
  reason: z.string().trim().max(240).optional().default(''),
});

export const stockHistoryQuerySchema = listQuerySchema.extend({
  productId: z.string().trim().optional(),
  type: z.enum(['IN', 'OUT', 'ADJUSTMENT']).optional(),
});
