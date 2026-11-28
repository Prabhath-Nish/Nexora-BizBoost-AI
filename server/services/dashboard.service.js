import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { Product } from '../models/Product.js';
import { MarketingPlan } from '../models/MarketingPlan.js';
import { Promotion } from '../models/Promotion.js';
import { CustomerReview } from '../models/CustomerReview.js';
import { Notification } from '../models/Notification.js';
import { AIRecommendation } from '../models/AIRecommendation.js';
import { computeFinanceSummaryFromList } from './finance.service.js';
import { computeStockStatus } from './inventory.service.js';
import { buildDateRangeFilter } from '../utils/queryParams.js';

const COLOMBO_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function toColomboYMD(date = new Date()) {
  return new Date(date.getTime() + COLOMBO_OFFSET_MS).toISOString().slice(0, 10);
}

export function resolveDashboardRange(range = 'thisMonth', from, to) {
  if (range === 'custom' || (from && to)) {
    return { range: 'custom', from, to };
  }

  const today = toColomboYMD(new Date());
  if (range === 'today') {
    return { range, from: today, to: today };
  }
  if (range === 'last7days') {
    const start = toColomboYMD(new Date(Date.now() - 6 * 86400000));
    return { range, from: start, to: today };
  }
  if (range === 'last30days') {
    const start = toColomboYMD(new Date(Date.now() - 29 * 86400000));
    return { range, from: start, to: today };
  }
  // thisMonth
  return { range: 'thisMonth', from: `${today.slice(0, 7)}-01`, to: today };
}

export async function getDashboardFinancialSummary(businessId, query = {}) {
  const resolved = resolveDashboardRange(query.range, query.from, query.to);
  const filter = { businessId };
  const dateFilter = buildDateRangeFilter(resolved.from, resolved.to);
  if (dateFilter) filter.transactionDate = dateFilter;

  const transactions = await FinancialTransaction.find(filter).sort({ transactionDate: -1 });
  return {
    range: resolved,
    ...computeFinanceSummaryFromList(transactions),
    recentTransactions: transactions.slice(0, 5).map((t) => t.toJSON()),
  };
}

export async function getDashboardInventorySummary(businessId) {
  const products = await Product.find({ businessId, isArchived: false });

  const lowStockProducts = products.filter(
    (p) => p.quantity > 0 && p.quantity <= p.minimumStock
  );
  const outOfStockProducts = products.filter((p) => p.quantity <= 0);
  const totalInventoryQuantity = products.reduce((s, p) => s + Math.max(0, p.quantity), 0);
  const totalInventoryValueMinor = products.reduce(
    (s, p) => s + Math.max(0, p.quantity) * p.purchasePriceMinor,
    0
  );

  const productsRequiringReorder = products
    .filter((p) => p.quantity <= p.minimumStock)
    .sort((a, b) => a.quantity - b.quantity)
    .map((p) => ({
      productId: p._id,
      name: p.name,
      SKU: p.SKU,
      quantity: p.quantity,
      minimumStock: p.minimumStock,
      targetStock: p.targetStock,
      suggestedReorderQty: Math.max(0, p.targetStock - p.quantity),
      unit: p.unit,
      stockStatus: computeStockStatus(p),
    }));

  return {
    totalActiveProducts: products.length,
    lowStockCount: lowStockProducts.length,
    outOfStockCount: outOfStockProducts.length,
    totalInventoryQuantity,
    totalInventoryValueMinor,
    productsRequiringReorder,
  };
}

export async function getDashboardMarketingSummary(businessId) {
  const [plans, promotions] = await Promise.all([
    MarketingPlan.find({ businessId }).sort({ weekStarting: -1 }).limit(1),
    Promotion.find({ businessId }),
  ]);

  const latestPlan = plans[0] || null;
  const tasks = latestPlan ? latestPlan.tasks : [];
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
  const pendingTasks = totalTasks - completedTasks;

  return {
    totalTasks,
    pendingTasks,
    completedTasks,
    completionRatePercent: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    activePromotions: promotions.filter((p) => p.status === 'Active').length,
    scheduledPromotions: promotions.filter((p) => p.status === 'Scheduled').length,
    tasks,
  };
}

export async function getDashboardNotificationsSummary(businessId) {
  const [totalUnresolved, unreadCount, criticalCount] = await Promise.all([
    Notification.countDocuments({ businessId, isResolved: false }),
    Notification.countDocuments({ businessId, isRead: false }),
    Notification.countDocuments({ businessId, isResolved: false, severity: 'Critical' }),
  ]);

  return { totalUnresolved, unreadCount, criticalCount };
}

export async function getDashboardOverview(businessId, query = {}) {
  const [financial, inventory, marketing, notifications, recommendations] = await Promise.all([
    getDashboardFinancialSummary(businessId, query),
    getDashboardInventorySummary(businessId),
    getDashboardMarketingSummary(businessId),
    getDashboardNotificationsSummary(businessId),
    AIRecommendation.find({ businessId, status: 'Active' }).sort({ createdAt: -1 }).limit(3),
  ]);

  return {
    range: financial.range,
    financial: {
      recordedIncomeMinor: financial.recordedIncomeMinor,
      cashReceivedMinor: financial.cashReceivedMinor,
      outstandingPaymentsMinor: financial.outstandingPaymentsMinor,
      recordedExpensesMinor: financial.recordedExpensesMinor,
      netRecordedAmountMinor: financial.netRecordedAmountMinor,
      disclaimer: financial.disclaimer,
    },
    inventory,
    marketing,
    notifications,
    recentTransactions: financial.recentTransactions,
    recommendations: recommendations.map((r) => r.toJSON()),
  };
}

/* ==================== ANALYTICS ==================== */

export async function getFinancialAnalytics(businessId, query = {}) {
  const resolved = resolveDashboardRange(query.range, query.from, query.to);
  const filter = { businessId };
  const dateFilter = buildDateRangeFilter(resolved.from, resolved.to);
  if (dateFilter) filter.transactionDate = dateFilter;

  const transactions = await FinancialTransaction.find(filter).sort({ transactionDate: 1 });
  const summary = computeFinanceSummaryFromList(transactions);

  const dailyMap = {};
  const weeklyMap = {};
  const monthlyMap = {};
  const incomeCategoryMap = {};
  const expenseCategoryMap = {};

  for (const tx of transactions) {
    const colomboDate = new Date(new Date(tx.transactionDate).getTime() + COLOMBO_OFFSET_MS);
    const dayKey = colomboDate.toISOString().slice(0, 10);
    const monthKey = dayKey.slice(0, 7);

    // ISO week bucket key (Monday start)
    const d = new Date(Date.UTC(colomboDate.getUTCFullYear(), colomboDate.getUTCMonth(), colomboDate.getUTCDate()));
    const dayOfWeek = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() - dayOfWeek + 1);
    const weekKey = d.toISOString().slice(0, 10);

    for (const [map, key] of [
      [dailyMap, dayKey],
      [weeklyMap, weekKey],
      [monthlyMap, monthKey],
    ]) {
      if (!map[key]) {
        map[key] = { period: key, incomeMinor: 0, cashReceivedMinor: 0, expensesMinor: 0 };
      }
      if (tx.type === 'INCOME') {
        map[key].incomeMinor += tx.amountMinor;
        map[key].cashReceivedMinor += tx.amountPaidMinor;
      } else {
        map[key].expensesMinor += tx.amountMinor;
      }
    }

    if (tx.type === 'INCOME') {
      incomeCategoryMap[tx.category] = (incomeCategoryMap[tx.category] || 0) + tx.amountMinor;
    } else {
      expenseCategoryMap[tx.category] = (expenseCategoryMap[tx.category] || 0) + tx.amountMinor;
    }
  }

  return {
    range: resolved,
    summary,
    dailySummaries: Object.values(dailyMap),
    weeklyTrends: Object.values(weeklyMap),
    monthlyTrends: Object.values(monthlyMap),
    incomeBreakdown: Object.entries(incomeCategoryMap).map(([category, amountMinor]) => ({
      category,
      amountMinor,
    })),
    expenseBreakdown: Object.entries(expenseCategoryMap).map(([category, amountMinor]) => ({
      category,
      amountMinor,
    })),
  };
}

export async function getInventoryAnalytics(businessId) {
  const products = await Product.find({ businessId, isArchived: false });
  const categoryMap = {};
  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;

  for (const p of products) {
    const status = computeStockStatus(p);
    if (status === 'In Stock') inStockCount += 1;
    else if (status === 'Low Stock') lowStockCount += 1;
    else outOfStockCount += 1;

    if (!categoryMap[p.category]) {
      categoryMap[p.category] = {
        category: p.category,
        productCount: 0,
        totalQuantity: 0,
        costValueMinor: 0,
      };
    }
    categoryMap[p.category].productCount += 1;
    categoryMap[p.category].totalQuantity += Math.max(0, p.quantity);
    categoryMap[p.category].costValueMinor += Math.max(0, p.quantity) * p.purchasePriceMinor;
  }

  return {
    totalActiveProducts: products.length,
    statusDistribution: { inStockCount, lowStockCount, outOfStockCount },
    categorySummaries: Object.values(categoryMap),
  };
}

export async function getMarketingAnalytics(businessId) {
  const [plans, promotions, reviews] = await Promise.all([
    MarketingPlan.find({ businessId }).sort({ weekStarting: -1 }),
    Promotion.find({ businessId }),
    CustomerReview.find({ businessId }),
  ]);

  let totalTasks = 0;
  let completedTasks = 0;
  const platformMap = {};

  for (const plan of plans) {
    for (const t of plan.tasks || []) {
      totalTasks += 1;
      if (t.status === 'COMPLETED') completedTasks += 1;
      if (!platformMap[t.platform]) {
        platformMap[t.platform] = { platform: t.platform, total: 0, completed: 0 };
      }
      platformMap[t.platform].total += 1;
      if (t.status === 'COMPLETED') platformMap[t.platform].completed += 1;
    }
  }

  const totalReviews = reviews.length;
  const repliedReviews = reviews.filter((r) => r.status === 'Replied').length;
  const avgRating =
    totalReviews > 0
      ? Number((reviews.reduce((s, r) => s + r.rating, 0) / totalReviews).toFixed(2))
      : 0;

  return {
    totalPlans: plans.length,
    taskStats: {
      totalTasks,
      completedTasks,
      pendingTasks: totalTasks - completedTasks,
      completionRatePercent: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    },
    tasksByPlatform: Object.values(platformMap),
    promotionsSummary: {
      total: promotions.length,
      active: promotions.filter((p) => p.status === 'Active').length,
      scheduled: promotions.filter((p) => p.status === 'Scheduled').length,
      completed: promotions.filter((p) => p.status === 'Completed').length,
    },
    reviewsSummary: {
      totalReviews,
      repliedReviews,
      pendingReviews: totalReviews - repliedReviews,
      averageRating: avgRating,
    },
  };
}
