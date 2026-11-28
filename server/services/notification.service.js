import { Notification } from '../models/Notification.js';
import { Product } from '../models/Product.js';
import { MarketingPlan } from '../models/MarketingPlan.js';
import { Promotion } from '../models/Promotion.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { AppError } from '../utils/AppError.js';
import { buildPaginationMeta } from '../utils/queryParams.js';
import { fromMinorUnits } from '../utils/money.js';

function getColomboTodayYMD() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * Safely creates or updates an unresolved notification without creating duplicates,
 * handling concurrent 11000 duplicate-key races gracefully.
 */
export async function upsertNotificationSafely(businessId, payload) {
  const existing = await Notification.findOne({
    businessId,
    dedupeKey: payload.dedupeKey,
    isResolved: false,
  });

  if (existing) {
    existing.type = payload.type;
    existing.severity = payload.severity;
    existing.title = payload.title;
    existing.message = payload.message;
    await existing.save();
    return existing;
  }

  try {
    return await Notification.create({
      ...payload,
      businessId,
      isRead: false,
      isResolved: false,
      resolvedAt: null,
    });
  } catch (err) {
    if (err?.code === 11000) {
      const winner = await Notification.findOne({
        businessId,
        dedupeKey: payload.dedupeKey,
        isResolved: false,
      });
      if (winner) {
        winner.type = payload.type;
        winner.severity = payload.severity;
        winner.title = payload.title;
        winner.message = payload.message;
        await winner.save();
        return winner;
      }
    }
    throw err;
  }
}

export async function resolveNotificationByDedupeKey(businessId, dedupeKey) {
  const active = await Notification.findOne({
    businessId,
    dedupeKey,
    isResolved: false,
  });
  if (active) {
    active.isResolved = true;
    active.resolvedAt = new Date();
    await active.save();
  }
  return active;
}

/**
 * Evaluates Inventory, Marketing, Finance, and Summary rules for automatic notifications.
 * Never throws to callers so primary business operations are never corrupted.
 */
export async function syncBusinessNotifications(businessId) {
  try {
    const [products, plans, promotions, unpaidIncome] = await Promise.all([
      Product.find({ businessId, isArchived: false }),
      MarketingPlan.find({ businessId }).sort({ weekStarting: -1 }).limit(1),
      Promotion.find({ businessId, status: 'Scheduled' }),
      FinancialTransaction.find({
        businessId,
        type: 'INCOME',
        paymentStatus: { $in: ['UNPAID', 'PARTIAL'] },
      }),
    ]);

    // 1. Inventory alerts
    for (const p of products) {
      const key = `STOCK:${p._id}`;
      if (p.quantity <= p.minimumStock) {
        const isOut = p.quantity <= 0;
        await upsertNotificationSafely(businessId, {
          type: isOut ? 'OUT_OF_STOCK' : 'LOW_STOCK',
          severity: isOut ? 'Critical' : 'Warning',
          title: isOut
            ? `${p.name} is Out of Stock`
            : `${p.name} is below minimum stock`,
          message: `${p.quantity} ${p.unit} remaining (minimum: ${p.minimumStock}).`,
          productId: p._id,
          dedupeKey: key,
        });
      } else {
        await resolveNotificationByDedupeKey(businessId, key);
      }
    }

    // 2. Marketing pending tasks & approaching promotions
    const latestPlan = plans[0];
    if (latestPlan) {
      const pendingCount = latestPlan.tasks.filter((t) => t.status !== 'COMPLETED').length;
      if (pendingCount > 0) {
        await upsertNotificationSafely(businessId, {
          type: 'MARKETING',
          severity: 'Info',
          title: `${pendingCount} Weekly Marketing Task(s) Pending`,
          message: 'Complete your remaining weekly marketing tasks to stay consistent.',
          dedupeKey: 'MARKETING:PENDING_TASKS',
        });
      } else {
        await resolveNotificationByDedupeKey(businessId, 'MARKETING:PENDING_TASKS');
      }
    }

    const nowMs = Date.now();
    const twoDaysMs = 48 * 60 * 60 * 1000;
    for (const promo of promotions) {
      const startMs = new Date(promo.startDate).getTime();
      if (startMs >= nowMs && startMs - nowMs <= twoDaysMs) {
        await upsertNotificationSafely(businessId, {
          type: 'MARKETING',
          severity: 'Info',
          title: `Upcoming Promotion: ${promo.name}`,
          message: `${promo.name} for ${promo.productName} starts soon.`,
          dedupeKey: `MARKETING:PROMO:${promo._id}`,
        });
      }
    }

    // 3. Finance unpaid/partial reminders
    for (const tx of unpaidIncome) {
      const dueLkr = fromMinorUnits(tx.amountDueMinor).toLocaleString('en-LK');
      await upsertNotificationSafely(businessId, {
        type: 'FINANCE',
        severity: 'Warning',
        title: `Outstanding Payment: LKR ${dueLkr}`,
        message: `${tx.description} (${tx.paymentStatus}) has LKR ${dueLkr} due.`,
        dedupeKey: `FINANCE:UNPAID:${tx._id}`,
      });
    }

    // 4. Daily Summary (Asia/Colombo)
    const todayYmd = getColomboTodayYMD();
    await upsertNotificationSafely(businessId, {
      type: 'SUMMARY',
      severity: 'Info',
      title: `Daily Business Summary (${todayYmd})`,
      message: `${products.length} active products tracked • ${unpaidIncome.length} unpaid income record(s).`,
      dedupeKey: `SUMMARY:${todayYmd}`,
    });
  } catch {
    // Non-fatal: notification sync must never break primary flows
  }
}

export async function listNotifications(businessId, query) {
  const filter = { businessId };
  if (query.type) filter.type = query.type;
  if (query.severity) filter.severity = query.severity;
  if (query.isRead !== undefined) filter.isRead = query.isRead;
  if (query.isResolved !== undefined) filter.isResolved = query.isResolved;

  const skip = (query.page - 1) * query.limit;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ businessId, isRead: false }),
  ]);

  return {
    items: items.map((n) => n.toJSON()),
    unreadCount,
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function getUnreadCount(businessId) {
  const unreadCount = await Notification.countDocuments({ businessId, isRead: false });
  return { unreadCount };
}

export async function markNotificationRead(businessId, id, isRead = true) {
  const notification = await Notification.findOne({ _id: id, businessId });
  if (!notification) {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  }
  notification.isRead = isRead;
  await notification.save();
  return notification.toJSON();
}

export async function markAllNotificationsRead(businessId) {
  const result = await Notification.updateMany(
    { businessId, isRead: false },
    { $set: { isRead: true } }
  );
  return { updatedCount: result.modifiedCount ?? 0 };
}

export async function resolveNotification(businessId, id) {
  const notification = await Notification.findOne({ _id: id, businessId });
  if (!notification) {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  }
  notification.isResolved = true;
  notification.resolvedAt = new Date();
  await notification.save();
  return notification.toJSON();
}
