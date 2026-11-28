import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { Product } from '../models/Product.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { MarketingPlan } from '../models/MarketingPlan.js';
import { Promotion } from '../models/Promotion.js';
import { CustomerReview } from '../models/CustomerReview.js';
import { AIRecommendation } from '../models/AIRecommendation.js';
import { Notification } from '../models/Notification.js';
import { getDBStatus } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta } from '../utils/queryParams.js';

export async function getAdminOverview() {
  const [
    users,
    businesses,
    products,
    transactions,
    plansCount,
    promotionsCount,
    reviewsCount,
    recommendationsCount,
    unresolvedNotifs,
    criticalNotifs,
  ] = await Promise.all([
    User.find({}),
    Business.find({}),
    Product.find({ isArchived: false }),
    FinancialTransaction.find({}),
    MarketingPlan.countDocuments({}),
    Promotion.countDocuments({}),
    CustomerReview.countDocuments({}),
    AIRecommendation.countDocuments({}),
    Notification.countDocuments({ isResolved: false }),
    Notification.countDocuments({ isResolved: false, severity: 'Critical' }),
  ]);

  let recordedIncomeMinor = 0;
  let cashReceivedMinor = 0;
  let outstandingPaymentsMinor = 0;
  let recordedExpensesMinor = 0;

  for (const tx of transactions) {
    if (tx.type === 'INCOME') {
      recordedIncomeMinor += tx.amountMinor;
      cashReceivedMinor += tx.amountPaidMinor;
      outstandingPaymentsMinor += tx.amountDueMinor;
    } else if (tx.type === 'EXPENSE') {
      recordedExpensesMinor += tx.amountMinor;
    }
  }

  const lowStockCount = products.filter(
    (p) => p.quantity > 0 && p.quantity <= p.minimumStock
  ).length;
  const outOfStockCount = products.filter((p) => p.quantity <= 0).length;

  return {
    system: {
      database: getDBStatus(),
      uptimeSeconds: Math.round(process.uptime()),
    },
    users: {
      total: users.length,
      active: users.filter((u) => u.isActive).length,
      admins: users.filter((u) => u.role === 'ADMIN').length,
      owners: users.filter((u) => u.role === 'OWNER').length,
    },
    businesses: {
      total: businesses.length,
    },
    inventory: {
      totalActiveProducts: products.length,
      lowStockCount,
      outOfStockCount,
    },
    financial: {
      totalTransactions: transactions.length,
      recordedIncomeMinor,
      cashReceivedMinor,
      outstandingPaymentsMinor,
      recordedExpensesMinor,
      netRecordedAmountMinor: recordedIncomeMinor - recordedExpensesMinor,
    },
    marketingAndAi: {
      plansCount,
      promotionsCount,
      reviewsCount,
      recommendationsCount,
    },
    notifications: {
      unresolvedNotifs,
      criticalNotifs,
    },
  };
}

export async function listAdminUsers(query) {
  const filter = {};
  if (query.role) filter.role = query.role;
  if (query.isActive !== undefined) filter.isActive = query.isActive;
  if (query.search) {
    const regex = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const skip = (query.page - 1) * query.limit;
  const [users, total, businesses] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
    User.countDocuments(filter),
    Business.find({}),
  ]);

  const bizByOwner = new Map(businesses.map((b) => [String(b.ownerId), b]));

  const items = users.map((u) => {
    const json = u.toJSON ? u.toJSON() : u;
    const biz = bizByOwner.get(String(json._id));
    return {
      ...json,
      businessName: biz ? biz.businessName : null,
      businessLocation: biz ? biz.location : null,
    };
  });

  return {
    items,
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function updateAdminUser(actingAdminId, targetUserId, payload) {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  if (String(actingAdminId) === String(user._id)) {
    if (payload.isActive === false) {
      throw new AppError('You cannot deactivate your own admin account', 400, 'SELF_DEACTIVATE');
    }
    if (payload.role && payload.role !== 'ADMIN') {
      throw new AppError('You cannot demote your own admin role', 400, 'SELF_DEMOTE');
    }
  }

  if (payload.isActive !== undefined) user.isActive = payload.isActive;
  if (payload.role !== undefined) user.role = payload.role;
  await user.save();

  return user.toJSON ? user.toJSON() : user;
}

export async function listAdminBusinesses(query) {
  const filter = {};
  if (query.search) {
    const regex = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ businessName: regex }, { location: regex }, { businessType: regex }];
  }

  const skip = (query.page - 1) * query.limit;
  const [businesses, total, users, products, transactions] = await Promise.all([
    Business.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
    Business.countDocuments(filter),
    User.find({}),
    Product.find({ isArchived: false }),
    FinancialTransaction.find({}),
  ]);

  const userMap = new Map(users.map((u) => [String(u._id), u]));

  const items = businesses.map((b) => {
    const json = b.toJSON ? b.toJSON() : b;
    const owner = userMap.get(String(json.ownerId));
    const bizProducts = products.filter((p) => String(p.businessId) === String(json._id));
    const bizTx = transactions.filter((t) => String(t.businessId) === String(json._id));

    const recordedIncomeMinor = bizTx
      .filter((t) => t.type === 'INCOME')
      .reduce((s, t) => s + t.amountMinor, 0);
    const recordedExpensesMinor = bizTx
      .filter((t) => t.type === 'EXPENSE')
      .reduce((s, t) => s + t.amountMinor, 0);

    return {
      ...json,
      ownerName: owner?.name || 'Unknown',
      ownerEmail: owner?.email || '',
      productCount: bizProducts.length,
      lowStockCount: bizProducts.filter((p) => p.quantity <= p.minimumStock).length,
      recordedIncomeMinor,
      recordedExpensesMinor,
      netRecordedAmountMinor: recordedIncomeMinor - recordedExpensesMinor,
    };
  });

  return {
    items,
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function getAdminAuditFeed() {
  const [stockMovements, transactions, notifications, recommendations] = await Promise.all([
    StockTransaction.find({}).sort({ createdAt: -1 }).limit(10),
    FinancialTransaction.find({}).sort({ createdAt: -1 }).limit(10),
    Notification.find({ isResolved: false }).sort({ createdAt: -1 }).limit(10),
    AIRecommendation.find({}).sort({ createdAt: -1 }).limit(10),
  ]);

  return {
    stockMovements: stockMovements.map((m) => (m.toJSON ? m.toJSON() : m)),
    transactions: transactions.map((t) => (t.toJSON ? t.toJSON() : t)),
    notifications: notifications.map((n) => (n.toJSON ? n.toJSON() : n)),
    recommendations: recommendations.map((r) => (r.toJSON ? r.toJSON() : r)),
  };
}
