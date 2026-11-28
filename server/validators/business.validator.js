import { z } from 'zod';

const notificationPrefsSchema = z.object({
  lowStock: z.boolean().optional(),
  marketingReminder: z.boolean().optional(),
  financialReminder: z.boolean().optional(),
  weeklySummary: z.boolean().optional(),
});

export const createBusinessSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  businessType: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(160),
  description: z.string().trim().max(500).optional().default(''),
  preferredLanguage: z.enum(['English', 'Sinhala', 'Tamil']).default('English'),
  currency: z.enum(['LKR', 'USD']).default('LKR'),
  dateFormat: z.enum(['YYYY-MM-DD', 'DD/MM/YYYY']).default('YYYY-MM-DD'),
  weeklyGoal: z.string().trim().max(240).optional().default(''),
  uniqueSellingPoint: z.string().trim().max(240).optional().default(''),
  notificationPreferences: notificationPrefsSchema.optional(),
});

export const updateBusinessSchema = createBusinessSchema.partial();
