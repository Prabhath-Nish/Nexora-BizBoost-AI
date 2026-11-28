import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import * as firebaseConfig from '../config/firebase.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { Notification } from '../models/Notification.js';
import { Product } from '../models/Product.js';
import { MarketingPlan } from '../models/MarketingPlan.js';
import { Promotion } from '../models/Promotion.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import {
  syncBusinessNotifications,
  upsertNotificationSafely,
} from '../services/notification.service.js';

describe('Module 7: Notifications Management', () => {
  const app = createApp();
  const userIdA = new mongoose.Types.ObjectId();
  const bizIdA = new mongoose.Types.ObjectId();
  const userIdB = new mongoose.Types.ObjectId();
  const bizIdB = new mongoose.Types.ObjectId();

  const tokenA = 'fb-token-A';
  const tokenB = 'fb-token-B';

  let notifStore = [];

  beforeEach(() => {
    notifStore = [];
    vi.restoreAllMocks();

    vi.spyOn(firebaseConfig, 'verifyFirebaseIdToken').mockImplementation(async (t) => {
      if (t === tokenA) return { uid: 'fb-A', email: 'a@fm.lk', name: 'Owner A' };
      if (t === tokenB) return { uid: 'fb-B', email: 'b@fm.lk', name: 'Owner B' };
      throw new Error('Invalid');
    });
    vi.spyOn(User, 'findOne').mockImplementation(async (q) => {
      if (q.firebaseUid === 'fb-A') return { _id: userIdA, firebaseUid: 'fb-A', name: 'Owner A', isActive: true, save: async () => {} };
      if (q.firebaseUid === 'fb-B') return { _id: userIdB, firebaseUid: 'fb-B', name: 'Owner B', isActive: true, save: async () => {} };
      return null;
    });

    vi.spyOn(Business, 'findOne').mockImplementation(async (q) => {
      if (String(q.ownerId) === String(userIdA)) return { _id: bizIdA, ownerId: userIdA };
      if (String(q.ownerId) === String(userIdB)) return { _id: bizIdB, ownerId: userIdB };
      return null;
    });

    const wrapList = (getArr) => {
      const q = {
        sort() { return q; },
        skip() { return q; },
        limit() { return q; },
        then(resolve) { resolve(getArr()); },
      };
      return q;
    };

    const matchNotif = (n, f = {}) => {
      if (f.businessId && String(n.businessId) !== String(f.businessId)) return false;
      if (f._id && String(n._id) !== String(f._id)) return false;
      if (f.type && n.type !== f.type) return false;
      if (f.severity && n.severity !== f.severity) return false;
      if (f.isRead !== undefined && n.isRead !== f.isRead) return false;
      if (f.isResolved !== undefined && n.isResolved !== f.isResolved) return false;
      if (f.dedupeKey && n.dedupeKey !== f.dedupeKey) return false;
      return true;
    };

    vi.spyOn(Notification, 'find').mockImplementation((f = {}) =>
      wrapList(() => notifStore.filter((n) => matchNotif(n, f)))
    );
    vi.spyOn(Notification, 'countDocuments').mockImplementation(
      async (f = {}) => notifStore.filter((n) => matchNotif(n, f)).length
    );
    vi.spyOn(Notification, 'findOne').mockImplementation(
      async (f = {}) => notifStore.find((n) => matchNotif(n, f)) || null
    );
    vi.spyOn(Notification, 'create').mockImplementation(async (data) => {
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        ...data,
        save: async () => doc,
        toJSON() {
          return { ...this };
        },
      };
      notifStore.push(doc);
      return doc;
    });
    vi.spyOn(Notification, 'updateMany').mockImplementation(async (f, u) => {
      let modifiedCount = 0;
      for (const n of notifStore) {
        if (matchNotif(n, f)) {
          Object.assign(n, u.$set || {});
          modifiedCount += 1;
        }
      }
      return { modifiedCount };
    });
  });

  it('automatically generates inventory, marketing, finance, and summary notifications without duplicates', async () => {
    const sugarId = new mongoose.Types.ObjectId();
    const milkId = new mongoose.Types.ObjectId();
    const txId = new mongoose.Types.ObjectId();

    vi.spyOn(Product, 'find').mockResolvedValue([
      { _id: sugarId, name: 'Sugar 1kg', quantity: 8, minimumStock: 15, unit: 'pack' },
      { _id: milkId, name: 'Milk Powder 400g', quantity: 0, minimumStock: 10, unit: 'pack' },
    ]);
    vi.spyOn(MarketingPlan, 'find').mockReturnValue({
      sort: () => ({
        limit: async () => [{ tasks: [{ status: 'PENDING' }, { status: 'COMPLETED' }] }],
      }),
    });
    vi.spyOn(Promotion, 'find').mockResolvedValue([]);
    vi.spyOn(FinancialTransaction, 'find').mockResolvedValue([
      { _id: txId, description: 'Canteen credit', paymentStatus: 'UNPAID', amountDueMinor: 2500000 },
    ]);

    await syncBusinessNotifications(bizIdA);
    const firstCount = notifStore.length;
    expect(firstCount).toBe(5); // 2 stock + 1 marketing + 1 finance + 1 summary

    // Running sync again must not duplicate unresolved notifications
    await syncBusinessNotifications(bizIdA);
    expect(notifStore.length).toBe(firstCount);

    // Check types
    expect(notifStore.some((n) => n.type === 'OUT_OF_STOCK' && n.severity === 'Critical')).toBe(true);
    expect(notifStore.some((n) => n.type === 'LOW_STOCK' && n.severity === 'Warning')).toBe(true);
    expect(notifStore.some((n) => n.type === 'MARKETING')).toBe(true);
    expect(notifStore.some((n) => n.type === 'FINANCE')).toBe(true);
    expect(notifStore.some((n) => n.type === 'SUMMARY')).toBe(true);
  });

  it('handles concurrent 11000 duplicate-key races and non-fatal sync errors safely', async () => {
    const existing = {
      _id: new mongoose.Types.ObjectId(),
      businessId: bizIdA,
      dedupeKey: 'STOCK:123',
      type: 'LOW_STOCK',
      severity: 'Warning',
      title: 'Old',
      message: 'Old',
      isRead: false,
      isResolved: false,
      save: async () => existing,
    };

    let findCalls = 0;
    vi.spyOn(Notification, 'findOne').mockImplementation(async () => {
      findCalls += 1;
      // 1st check sees nothing (race), 2nd check after 11000 finds winner
      return findCalls === 1 ? null : existing;
    });
    vi.spyOn(Notification, 'create').mockRejectedValueOnce({ code: 11000 });

    const res = await upsertNotificationSafely(bizIdA, {
      type: 'OUT_OF_STOCK',
      severity: 'Critical',
      title: 'Updated title',
      message: 'Updated msg',
      dedupeKey: 'STOCK:123',
    });

    expect(res.title).toBe('Updated title');
    expect(res.severity).toBe('Critical');

    // Sync error does not throw
    vi.spyOn(Product, 'find').mockRejectedValueOnce(new Error('DB glitch'));
    await expect(syncBusinessNotifications(bizIdA)).resolves.toBeUndefined();
  });

  it('lists, filters, counts unread, marks read, marks all read, resolves, and enforces ownership', async () => {
    const unauth = await request(app).get('/api/notifications');
    expect(unauth.status).toBe(401);

    await Notification.create({
      businessId: bizIdA,
      type: 'OUT_OF_STOCK',
      severity: 'Critical',
      title: 'Milk Powder Out',
      message: '0 left',
      dedupeKey: 'STOCK:1',
      isRead: false,
      isResolved: false,
    });
    await Notification.create({
      businessId: bizIdA,
      type: 'FINANCE',
      severity: 'Warning',
      title: 'Unpaid LKR 25,000',
      message: 'Due soon',
      dedupeKey: 'FINANCE:1',
      isRead: false,
      isResolved: false,
    });

    const unreadRes = await request(app)
      .get('/api/notifications/unread-count')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(unreadRes.status).toBe(200);
    expect(unreadRes.body.data.unreadCount).toBe(2);

    const listRes = await request(app)
      .get('/api/notifications?type=OUT_OF_STOCK&severity=Critical')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items.length).toBe(1);
    const notifId = listRes.body.data.items[0]._id;

    // Cross-business blocked
    const crossRes = await request(app)
      .patch(`/api/notifications/${notifId}/read`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ isRead: true });
    expect(crossRes.status).toBe(404);

    // Mark one read
    const readOne = await request(app)
      .patch(`/api/notifications/${notifId}/read`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ isRead: true });
    expect(readOne.status).toBe(200);
    expect(readOne.body.data.notification.isRead).toBe(true);

    // Resolve one
    const resolveRes = await request(app)
      .patch(`/api/notifications/${notifId}/resolve`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.data.notification.isResolved).toBe(true);
    expect(resolveRes.body.data.notification.resolvedAt).toBeTruthy();

    // Mark all read
    const readAll = await request(app)
      .patch('/api/notifications/read-all')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(readAll.status).toBe(200);
    expect(readAll.body.data.updatedCount).toBe(1);

    const unreadAfter = await request(app)
      .get('/api/notifications/unread-count')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(unreadAfter.body.data.unreadCount).toBe(0);
  });
});
