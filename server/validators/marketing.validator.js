import { z } from 'zod';
import { listQuerySchema } from '../utils/queryParams.js';

const languageEnum = z.enum(['English', 'Sinhala', 'Tamil']);

const taskInputSchema = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(500).optional().default(''),
  durationMinutes: z.number().int().min(1).max(240).default(10),
  platform: z.string().trim().min(1).max(80),
  content: z.string().trim().max(2000).optional().default(''),
  CTA: z.string().trim().max(240).optional().default(''),
  status: z.enum(['PENDING', 'COMPLETED']).default('PENDING'),
});

export const createPlanSchema = z.object({
  weekStarting: z.string().min(1, 'weekStarting is required'),
  weekTheme: z.string().trim().max(160).optional().default(''),
  language: languageEnum.default('English'),
  tasks: z.array(taskInputSchema).min(1).max(14),
});

export const updatePlanSchema = createPlanSchema.partial();

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(500).optional(),
  durationMinutes: z.number().int().min(1).max(240).optional(),
  platform: z.string().trim().min(1).max(80).optional(),
  content: z.string().trim().max(2000).optional(),
  CTA: z.string().trim().max(240).optional(),
  status: z.enum(['PENDING', 'COMPLETED']).optional(),
});

export const createDraftSchema = z.object({
  contentType: z.string().trim().min(1).max(80),
  platform: z.string().trim().min(1).max(80),
  product: z.string().trim().max(160).optional().default(''),
  description: z.string().trim().max(500).optional().default(''),
  audience: z.string().trim().max(160).optional().default(''),
  objective: z.string().trim().max(160).optional().default(''),
  language: languageEnum.default('English'),
  tone: z.string().trim().max(80).optional().default('Friendly'),
  headline: z.string().trim().max(240).optional().default(''),
  caption: z.string().trim().min(1, 'caption is required').max(2000),
  hashtags: z.string().trim().max(400).optional().default(''),
  CTA: z.string().trim().max(240).optional().default(''),
  imageDescription: z.string().trim().max(400).optional().default(''),
});

export const updateDraftSchema = createDraftSchema.partial();

export const createPromotionSchema = z
  .object({
    productId: z.string().trim().nullable().optional(),
    productName: z.string().trim().min(1).max(140),
    name: z.string().trim().min(1).max(160),
    originalPriceMinor: z.number().int().min(0),
    discountPercent: z.number().min(1, 'Discount must be at least 1%').max(95, 'Discount cannot exceed 95%'),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    status: z.enum(['Active', 'Scheduled', 'Completed']).default('Scheduled'),
    source: z.enum(['AI Suggestion', 'Owner Approved']).default('Owner Approved'),
    targetCustomers: z.string().trim().max(200).optional().default(''),
    description: z.string().trim().max(500).optional().default(''),
  })
  .strict();

export const updatePromotionSchema = z
  .object({
    productId: z.string().trim().nullable().optional(),
    productName: z.string().trim().min(1).max(140).optional(),
    name: z.string().trim().min(1).max(160).optional(),
    originalPriceMinor: z.number().int().min(0).optional(),
    discountPercent: z.number().min(1).max(95).optional(),
    startDate: z.string().min(1).optional(),
    endDate: z.string().min(1).optional(),
    status: z.enum(['Active', 'Scheduled', 'Completed']).optional(),
    source: z.enum(['AI Suggestion', 'Owner Approved']).optional(),
    targetCustomers: z.string().trim().max(200).optional(),
    description: z.string().trim().max(500).optional(),
  })
  .strict();

export const createReviewSchema = z.object({
  customerName: z.string().trim().min(1).max(120),
  rating: z.number().int().min(1).max(5),
  reviewDate: z.string().min(1),
  text: z.string().trim().min(1).max(1000),
  status: z.enum(['Pending', 'Replied']).default('Pending'),
  suggestedReply: z.string().trim().max(1000).optional().default(''),
});

export const updateReviewSchema = z.object({
  customerName: z.string().trim().min(1).max(120).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  reviewDate: z.string().min(1).optional(),
  text: z.string().trim().min(1).max(1000).optional(),
  status: z.enum(['Pending', 'Replied']).optional(),
  suggestedReply: z.string().trim().max(1000).optional(),
});

export const listMarketingQuerySchema = listQuerySchema.extend({
  status: z.string().trim().optional(),
  language: languageEnum.optional(),
  source: z.enum(['AI Suggestion', 'Owner Approved']).optional(),
});

/* ==================== AI GENERATION SCHEMAS ==================== */

export const generatePlanInputSchema = z.object({
  language: languageEnum.default('English'),
  weekStarting: z.string().optional(),
  focusNote: z.string().trim().max(240).optional().default(''),
});

export const geminiPlanOutputSchema = z.object({
  weekTheme: z.string().trim().min(1).max(160),
  tasks: z
    .array(
      z.object({
        day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
        title: z.string().trim().min(1).max(200),
        description: z.string().trim().max(500).default(''),
        durationMinutes: z.number().int().min(5).max(60).default(10),
        platform: z.string().trim().min(1).max(80),
        content: z.string().trim().min(1).max(2000),
        CTA: z.string().trim().max(240).default(''),
      })
    )
    .length(5),
});

export const geminiSingleTaskOutputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(500).default(''),
  durationMinutes: z.number().int().min(5).max(60).default(10),
  platform: z.string().trim().min(1).max(80),
  content: z.string().trim().min(1).max(2000),
  CTA: z.string().trim().max(240).default(''),
});

export const generateDraftInputSchema = z.object({
  contentType: z.string().trim().min(1).max(80),
  platform: z.string().trim().min(1).max(80),
  product: z.string().trim().max(160).optional().default(''),
  description: z.string().trim().max(500).optional().default(''),
  audience: z.string().trim().max(160).optional().default(''),
  objective: z.string().trim().max(160).optional().default(''),
  language: languageEnum.default('English'),
  tone: z.string().trim().max(80).optional().default('Friendly'),
});

export const geminiDraftOutputSchema = z.object({
  headline: z.string().trim().min(1).max(240),
  caption: z.string().trim().min(1).max(2000),
  hashtags: z.string().trim().max(400).default(''),
  CTA: z.string().trim().max(240).default(''),
  imageDescription: z.string().trim().max(400).default(''),
});

export const generateReviewReplyInputSchema = z.object({
  customerName: z.string().trim().min(1).max(120).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  text: z.string().trim().min(1).max(1000).optional(),
  language: languageEnum.default('English'),
});

export const geminiReviewReplyOutputSchema = z.object({
  suggestedReply: z.string().trim().min(1).max(1000),
});

export const geminiPromotionSuggestionsSchema = z.object({
  suggestions: z
    .array(
      z.object({
        productName: z.string().trim().min(1).max(140),
        name: z.string().trim().min(1).max(160),
        discountPercent: z.number().min(5).max(40),
        targetCustomers: z.string().trim().max(200).default('Local shoppers'),
        description: z.string().trim().max(500).default(''),
      })
    )
    .min(1)
    .max(3),
});
