import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import * as firebaseConfig from '../config/firebase.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { Product } from '../models/Product.js';
import { MarketingPlan } from '../models/MarketingPlan.js';
import { Promotion } from '../models/Promotion.js';
import { CustomerReview } from '../models/CustomerReview.js';
import { Notification } from '../models/Notification.js';
import { AIRecommendation } from '../models/AIRecommendation.js';

describe('Module 8: Dashboard & Analytics Integration', () => {
  const app = createApp();
  const userIdA = new mongoose.Types.ObjectId();
  const bizIdA = new mongoose.Types.ObjectId();
  const userIdB = new mongoose.Types.ObjectId();
  const bizIdB = new mongoose.Types.ObjectId();

  const tokenA = 'fb-token-A';
  const tokenB = 'fb-token-B';

  let txStore = [];
  let prodStore = [];
  let planStore = [];
  let promoStore = [];
  let reviewStore = [];
  let notifStore = [];
  let recStore = [];

  beforeEach(() => {
    vi.restoreAllMocks();

    txStore = [
      {
        _id: new mongoose.Types.ObjectId(),
        businessId: bizIdA,
        type: 'INCOME',
        category: 'Product Sales',
        amountMinor: 46000000,
        amountPaidMinor: 46000000,
        amountDueMinor: 0,
        paymentStatus: 'PAID',
        transactionDate: new Date('2026-11-28T06:00:00.000Z'),
        description: 'Counter sales',
        toJSON() { return this; },
      },
      {
        _id: new mongoose.Types.ObjectId(),
        businessId: bizIdA,
        type: 'INCOME',
        category: 'Other Income',
        amountMinor: 2500000,
        amountPaidMinor: 1000000, // Partial payment
        amountDueMinor: 1500000,
        paymentStatus: 'PARTIAL',
        transactionDate: new Date('2026-11-28T08:00:00.000Z'),
        description: 'Canteen credit',
        toJSON() { return this; },
      },
      {
        _id: new mongoose.Types.ObjectId(),
        businessId: bizIdA,
        type: 'EXPENSE',
        category: 'Stock Purchases',
        amountMinor: 28650000,
        amountPaidMinor: 28650000,
        amountDueMinor: 0,
        paymentStatus: 'PAID',
        transactionDate: new Date('2026-11-27T08:00:00.000Z'),
        description: 'Wholesale restock',
        toJSON() { return this; },
      },
    ];

    prodStore = [
      {
        _id: new mongoose.Types.ObjectId(),
        businessId: bizIdA,
        name: 'Rice 5kg',
        category: 'Grains',
        SKU: 'PRD001',
        unit: 'bag',
        quantity: 45,
        minimumStock: 20,
        targetStock: 60,
        purchasePriceMinor: 115000,
        isArchived: false,
      },
      {
        _id: new mongoose.Types.ObjectId(),
        businessId: bizIdA,
        name: 'Sugar 1kg',
        category: 'Grains',
        SKU: 'PRD002',
        unit: 'pack',
        quantity: 8,
        minimumStock: 15,
        targetStock: 40,
        purchasePriceMinor: 24000,
        isArchived: false,
      },
      {
        _id: new mongoose.Types.ObjectId(),
        businessId: bizIdA,
        name: 'Milk Powder 400g',
        category: 'Dairy',
        SKU: 'PRD003',
        unit: 'pack',
        quantity: 0,
        minimumStock: 10,
        targetStock: 25,
        purchasePriceMinor: 98000,
        isArchived: false,
      },
      {
        _id: new mongoose.Types.ObjectId(),
        businessId: bizIdA,
        name: 'Archived Item',
        category: 'Other',
        SKU: 'OLD001',
        unit: 'pcs',
        quantity: 100,
        minimumStock: 10,
        targetStock: 20,
        purchasePriceMinor: 10000,
        isArchived: true,
      },
    ];

    planStore = [
      {
        businessId: bizIdA,
        weekStarting: new Date('2026-11-23'),
        tasks: [
          { platform: 'Facebook', status: 'COMPLETED' },
          { platform: 'WhatsApp', status: 'PENDING' },
          { platform: 'Facebook', status: 'PENDING' },
        ],
      },
    ];

    promoStore = [
      { businessId: bizIdA, status: 'Active' },
      { businessId: bizIdA, status: 'Scheduled' },
    ];

    reviewStore = [
      { businessId: bizIdA, rating: 5, status: 'Replied' },
      { businessId: bizIdA, rating: 4, status: 'Pending' },
    ];

    notifStore = [
      { businessId: bizIdA, isRead: false, isResolved: false, severity: 'Critical' },
      { businessId: bizIdA, isRead: true, isResolved: false, severity: 'Warning' },
      { businessId: bizIdA, isRead: true, isResolved: true, severity: 'Info' },
    ];

    recStore = [
      {
        _id: new mongoose.Types.ObjectId(),
        businessId: bizIdA,
        status: 'Active',
        title: 'Restock Milk Powder 400g',
        toJSON() { return this; },
      },
    ];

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

    const wrap = (arr) => {
      const q = {
        sort() { return q; },
        limit() { return q; },
        then(resolve) { resolve(arr); },
      };
      return q;
    };

    vi.spyOn(FinancialTransaction, 'find').mockImplementation((f = {}) =>
      wrap(
        txStore.filter((t) => {
          if (String(t.businessId) !== String(f.businessId)) return false;
          if (f.transactionDate) {
            const d = new Date(t.transactionDate).getTime();
            if (f.transactionDate.$gte && d < f.transactionDate.$gte.getTime()) return false;
            if (f.transactionDate.$lte && d > f.transactionDate.$lte.getTime()) return false;
          }
          return true;
        })
      )
    );

    vi.spyOn(Product, 'find').mockImplementation((f = {}) =>
      wrap(
        prodStore.filter(
          (p) =>
            String(p.businessId) === String(f.businessId) &&
            (f.isArchived === undefined || p.isArchived === f.isArchived)
        )
      )
    );

    vi.spyOn(MarketingPlan, 'find').mockImplementation((f = {}) =>
      wrap(planStore.filter((p) => String(p.businessId) === String(f.businessId)))
    );
    vi.spyOn(Promotion, 'find').mockImplementation((f = {}) =>
      wrap(promoStore.filter((p) => String(p.businessId) === String(f.businessId)))
    );
    vi.spyOn(CustomerReview, 'find').mockImplementation((f = {}) =>
      wrap(reviewStore.filter((r) => String(r.businessId) === String(f.businessId)))
    );
    vi.spyOn(Notification, 'countDocuments').mockImplementation(
      async (f = {}) =>
        notifStore.filter((n) => {
          if (String(n.businessId) !== String(f.businessId)) return false;
          if (f.isRead !== undefined && n.isRead !== f.isRead) return false;
          if (f.isResolved !== undefined && n.isResolved !== f.isResolved) return false;
          if (f.severity && n.severity !== f.severity) return false;
          return true;
        }).length
    );
    vi.spyOn(AIRecommendation, 'find').mockImplementation((f = {}) =>
      wrap(recStore.filter((r) => String(r.businessId) === String(f.businessId)))
    );
  });

  it('returns accurate combined dashboard metrics excluding archived products and distinguishing cash received', async () => {
    const unauth = await request(app).get('/api/dashboard');
    expect(unauth.status).toBe(401);

    const res = await request(app)
      .get('/api/dashboard?range=custom&from=2026-11-01&to=2026-11-30')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.data.financial).toMatchObject({
      recordedIncomeMinor: 48500000,
      cashReceivedMinor: 47000000,
      outstandingPaymentsMinor: 1500000,
      recordedExpensesMinor: 28650000,
      netRecordedAmountMinor: 19850000,
    });
    expect(res.body.data.inventory).toMatchObject({
      totalActiveProducts: 3, // Excludes archived item
      lowStockCount: 1,
      outOfStockCount: 1,
      totalInventoryQuantity: 53,
    });
    expect(res.body.data.inventory.productsRequiringReorder.length).toBe(2);
    expect(res.body.data.marketing).toMatchObject({
      totalTasks: 3,
      completedTasks: 1,
      pendingTasks: 2,
      completionRatePercent: 33,
      activePromotions: 1,
      scheduledPromotions: 1,
    });
    expect(res.body.data.notifications).toEqual({
      totalUnresolved: 2,
      unreadCount: 1,
      criticalCount: 1,
    });
  });

  it('returns accurate financial, inventory, and marketing analytics + date filtering', async () => {
    const finRes = await request(app)
      .get('/api/analytics/financial?range=custom&from=2026-11-28&to=2026-11-28')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(finRes.status).toBe(200);
    // Nov 27 expense excluded by Nov 28 filter
    expect(finRes.body.data.summary.recordedExpensesMinor).toBe(0);
    expect(finRes.body.data.dailySummaries.length).toBe(1);

    const invRes = await request(app)
      .get('/api/analytics/inventory')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(invRes.status).toBe(200);
    expect(invRes.body.data.statusDistribution).toEqual({
      inStockCount: 1,
      lowStockCount: 1,
      outOfStockCount: 1,
    });

    const mktRes = await request(app)
      .get('/api/analytics/marketing')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(mktRes.status).toBe(200);
    expect(mktRes.body.data.reviewsSummary.averageRating).toBe(4.5);
  });

  it('handles empty datasets safely and isolates Business B', async () => {
    const resB = await request(app)
      .get('/api/dashboard?range=today')
      .set('Authorization', `Bearer ${tokenB}`);

    expect(resB.status).toBe(200);
    expect(resB.body.data.financial.recordedIncomeMinor).toBe(0);
    expect(resB.body.data.inventory.totalActiveProducts).toBe(0);
    expect(resB.body.data.marketing.completionRatePercent).toBe(0);
    expect(resB.body.data.notifications.unreadCount).toBe(0);

    const mktB = await request(app)
      .get('/api/analytics/marketing')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(mktB.status).toBe(200);
    expect(mktB.body.data.reviewsSummary.averageRating).toBe(0);
  });
});
