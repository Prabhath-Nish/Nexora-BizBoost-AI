import { z } from 'zod';
import { AIRecommendation } from '../models/AIRecommendation.js';
import { Product } from '../models/Product.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { MarketingPlan } from '../models/MarketingPlan.js';
import { Promotion } from '../models/Promotion.js';
import { CustomerReview } from '../models/CustomerReview.js';
import { computeFinanceSummaryFromList } from './finance.service.js';
import { geminiAdvisorResponseSchema } from '../validators/advisor.validator.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta } from '../utils/queryParams.js';
import { fromMinorUnits } from '../utils/money.js';

export async function collectBusinessSnapshot(business) {
  const businessId = business._id;
  const [products, recentMovements, transactions, plans, promotions, reviews] =
    await Promise.all([
      Product.find({ businessId, isArchived: false }),
      StockTransaction.find({ businessId }).sort({ createdAt: -1 }).limit(10),
      FinancialTransaction.find({ businessId }).sort({ transactionDate: -1 }).limit(50),
      MarketingPlan.find({ businessId }).sort({ weekStarting: -1 }).limit(1),
      Promotion.find({ businessId }).sort({ startDate: -1 }).limit(10),
      CustomerReview.find({ businessId }).sort({ reviewDate: -1 }).limit(10),
    ]);

  const lowStockProducts = products.filter((p) => p.quantity <= p.minimumStock);
  const outOfStockProducts = products.filter((p) => p.quantity <= 0);
  const financeSummary = computeFinanceSummaryFromList(transactions);

  const expenseByCategory = {};
  for (const tx of transactions) {
    if (tx.type === 'EXPENSE') {
      expenseByCategory[tx.category] =
        (expenseByCategory[tx.category] || 0) + tx.amountMinor;
    }
  }
  const topExpenseCategory = Object.entries(expenseByCategory).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const latestPlan = plans[0] || null;
  const pendingTasks = latestPlan
    ? latestPlan.tasks.filter((t) => t.status !== 'COMPLETED').length
    : 0;
  const totalTasks = latestPlan ? latestPlan.tasks.length : 0;
  const pendingReviews = reviews.filter((r) => r.status === 'Pending').length;
  const activePromotions = promotions.filter((p) => p.status === 'Active').length;

  return {
    businessName: business.businessName,
    businessType: business.businessType,
    location: business.location,
    currency: business.currency || 'LKR',
    totalProducts: products.length,
    lowStockProducts: lowStockProducts.map((p) => ({
      name: p.name,
      quantity: p.quantity,
      minimumStock: p.minimumStock,
      targetStock: p.targetStock,
      unit: p.unit,
    })),
    outOfStockCount: outOfStockProducts.length,
    recentMovementsCount: recentMovements.length,
    financeSummary,
    topExpenseCategory: topExpenseCategory
      ? { category: topExpenseCategory[0], amountMinor: topExpenseCategory[1] }
      : null,
    pendingTasks,
    totalTasks,
    activePromotions,
    pendingReviews,
  };
}

export function buildDeterministicRecommendations(snapshot) {
  const recs = [];

  if (snapshot.lowStockProducts.length > 0) {
    const top = snapshot.lowStockProducts[0];
    const reorder = Math.max(0, top.targetStock - top.quantity);
    recs.push({
      category: 'Inventory',
      priority: top.quantity <= 0 ? 'High' : 'Medium',
      title: `Replenish ${top.name}`,
      explanation: `${top.name} is at ${top.quantity} ${top.unit} (minimum: ${top.minimumStock}). Replenishing early avoids lost sales.`,
      supportingData: `${snapshot.lowStockProducts.length} low/out-of-stock products • ${top.name}: ${top.quantity}/${top.targetStock}`,
      suggestedAction: `Record Stock In (+${reorder} ${top.unit})`,
      targetPage: 'stock-alerts',
      isDemoExample: false,
    });
  }

  if (snapshot.financeSummary.outstandingPaymentsMinor > 0) {
    const dueLkr = fromMinorUnits(snapshot.financeSummary.outstandingPaymentsMinor).toLocaleString(
      'en-LK'
    );
    recs.push({
      category: 'Finance',
      priority: 'High',
      title: 'Follow up on Outstanding Payments',
      explanation: `You have LKR ${dueLkr} in unpaid or partial customer transactions. Collecting due amounts improves cash flow.`,
      supportingData: `Outstanding: LKR ${dueLkr}`,
      suggestedAction: 'Review unpaid income records and send reminders',
      targetPage: 'finance-income',
      isDemoExample: false,
    });
  }

  if (snapshot.topExpenseCategory) {
    const expLkr = fromMinorUnits(snapshot.topExpenseCategory.amountMinor).toLocaleString(
      'en-LK'
    );
    recs.push({
      category: 'Finance',
      priority: 'Medium',
      title: `Review ${snapshot.topExpenseCategory.category} Spending`,
      explanation: `${snapshot.topExpenseCategory.category} is your largest recorded expense category.`,
      supportingData: `${snapshot.topExpenseCategory.category}: LKR ${expLkr}`,
      suggestedAction: 'Check expense breakdown for supplier or cost savings',
      targetPage: 'finance-expenses',
      isDemoExample: false,
    });
  }

  if (snapshot.pendingTasks > 0) {
    recs.push({
      category: 'Marketing',
      priority: 'Medium',
      title: 'Complete Pending Weekly Marketing Tasks',
      explanation: `You have ${snapshot.pendingTasks} of ${snapshot.totalTasks} weekly marketing tasks remaining.`,
      supportingData: `Pending tasks: ${snapshot.pendingTasks}/${snapshot.totalTasks}`,
      suggestedAction: 'Open Weekly Plans and publish the next task',
      targetPage: 'marketing-plans',
      isDemoExample: false,
    });
  }

  if (snapshot.pendingReviews > 0) {
    recs.push({
      category: 'Growth',
      priority: 'Low',
      title: 'Reply to Pending Customer Reviews',
      explanation: `${snapshot.pendingReviews} customer review(s) are waiting for a reply. Timely responses build local trust.`,
      supportingData: `Pending reviews: ${snapshot.pendingReviews}`,
      suggestedAction: 'Draft and copy replies in Review Replies',
      targetPage: 'marketing-reviews',
      isDemoExample: false,
    });
  }

  if (recs.length === 0) {
    recs.push({
      category: 'Growth',
      priority: 'Low',
      title: 'Add More Products & Transactions for Deeper Insights',
      explanation:
        'There is not enough operational data yet to surface specific alerts. Log products, sales, and expenses regularly.',
      supportingData: `Products: ${snapshot.totalProducts} • Active promotions: ${snapshot.activePromotions}`,
      suggestedAction: 'Add products or record daily income and expenses',
      targetPage: 'dashboard',
      isDemoExample: false,
    });
  }

  return recs;
}

export async function callGeminiAdvisor(snapshot) {
  if (!env.GEMINI_API_KEY) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      env.GEMINI_API_KEY
    )}`;

    const prompt = [
      'You are an analytical small-business advisor.',
      'Use ONLY the verified JSON snapshot provided below. Do not invent facts, prices, or metrics.',
      'Return valid JSON matching: { "recommendations": [{ "category": "Inventory|Marketing|Finance|Growth", "priority": "High|Medium|Low", "title": "...", "explanation": "...", "supportingData": "...", "suggestedAction": "...", "targetPage": "dashboard|stock-alerts|finance-income|finance-expenses|marketing-plans|marketing-reviews" }] }.',
      `Snapshot: ${JSON.stringify(snapshot)}`,
    ].join('\n');

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const raw = await response.json();
    const text = raw?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error('Empty Gemini response');
    }

    const parsedJson = JSON.parse(text);
    const validated = geminiAdvisorResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      throw new Error('Invalid Gemini structured output');
    }

    return validated.data.recommendations.map((r) => ({
      ...r,
      isDemoExample: false,
    }));
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateRecommendations(business) {
  const snapshot = await collectBusinessSnapshot(business);
  let items = null;
  let source = 'fallback';

  try {
    items = await callGeminiAdvisor(snapshot);
    if (items && items.length > 0) {
      source = 'gemini';
    }
  } catch {
    // Safe fallback when Gemini fails, times out, hits rate limits, or returns malformed JSON
    items = null;
  }

  if (!items) {
    items = buildDeterministicRecommendations(snapshot);
    source = 'fallback';
  }

  const docs = await AIRecommendation.create(
    items.map((item) => ({
      ...item,
      businessId: business._id,
    }))
  );

  const saved = Array.isArray(docs) ? docs : [docs];
  return {
    source,
    recommendations: saved.map((d) => d.toJSON()),
  };
}

export async function listRecommendations(businessId, query) {
  const filter = { businessId };
  if (query.category) filter.category = query.category;
  if (query.priority) filter.priority = query.priority;
  if (query.status) filter.status = query.status;

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    AIRecommendation.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
    AIRecommendation.countDocuments(filter),
  ]);

  return {
    items: items.map((r) => r.toJSON()),
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function getRecommendationById(businessId, id) {
  const rec = await AIRecommendation.findOne({ _id: id, businessId });
  if (!rec) {
    throw new AppError('Recommendation not found', 404, 'RECOMMENDATION_NOT_FOUND');
  }
  return rec.toJSON();
}

export async function updateRecommendationStatus(businessId, id, payload) {
  const rec = await AIRecommendation.findOne({ _id: id, businessId });
  if (!rec) {
    throw new AppError('Recommendation not found', 404, 'RECOMMENDATION_NOT_FOUND');
  }
  rec.status = payload.status;
  await rec.save();
  return rec.toJSON();
}
