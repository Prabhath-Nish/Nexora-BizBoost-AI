import { z } from 'zod';
import { listQuerySchema } from '../utils/queryParams.js';

export const listRecommendationsQuerySchema = listQuerySchema.extend({
  category: z.enum(['Inventory', 'Marketing', 'Finance', 'Growth']).optional(),
  priority: z.enum(['High', 'Medium', 'Low']).optional(),
  status: z.enum(['Active', 'Acknowledged', 'Dismissed']).optional(),
});

export const updateRecommendationSchema = z.object({
  status: z.enum(['Active', 'Acknowledged', 'Dismissed']),
});

export const geminiRecommendationItemSchema = z.object({
  category: z.enum(['Inventory', 'Marketing', 'Finance', 'Growth']),
  priority: z.enum(['High', 'Medium', 'Low']),
  title: z.string().trim().min(3).max(200),
  explanation: z.string().trim().min(5).max(800),
  supportingData: z.string().trim().min(3).max(400),
  suggestedAction: z.string().trim().min(3).max(300),
  targetPage: z.string().trim().default('dashboard'),
});

export const geminiAdvisorResponseSchema = z.object({
  recommendations: z.array(geminiRecommendationItemSchema).min(1).max(6),
});
