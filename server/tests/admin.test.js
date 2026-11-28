import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import * as firebaseConfig from '../config/firebase.js';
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

describe('Admin Dashboard API', () => {
  const app = createApp();
  const adminId = new mongoose.Types.ObjectId();
  const ownerId = new mongoose.Types.ObjectId();
  const bizId = new mongoose.Types.ObjectId();
  const adminToken = 'fb-admin-token';
  const ownerToken = 'fb-owner-token';

  let usersStore = [];

  beforeEach(() => {
    vi.restoreAllMocks();
    usersStore = [
      {
        _id: adminId,
        firebaseUid: 'fb-admin',
        name: 'Platform Admin',
        email: 'admin@bizboost.lk',
        role: 'ADMIN',
        isActive: true,
        save: async function () { return this; },
        toJSON() { return { ...this }; },
      },
      {
        _id: ownerId,
        firebaseUid: 'fb-owner',
        name: 'Kavinda Perera',
        email: 'owner@freshmart.lk',
        role: 'OWNER',
        isActive: true,
        save: async function () { return this; },
        toJSON() { return { ...this }; },
      },
    ];

    vi.spyOn(firebaseConfig, 'verifyFirebaseIdToken').mockImplementation(async (t) => {
      if (t === adminToken) return { uid: 'fb-admin', email: 'admin@bizboost.lk', name: 'Platform Admin' };
      if (t === ownerToken) return { uid: 'fb-owner', email: 'owner@freshmart.lk', name: 'Kavinda Perera' };
      throw new Error('Invalid token');
    });

    vi.spyOn(User, 'findOne').mockImplementation(async (q) => {
      return usersStore.find((u) => u.firebaseUid === q.firebaseUid) || null;
    });

    vi.spyOn(User, 'findById').mockImplementation(async (id) => {
      return usersStore.find((u) => String(u._id) === String(id)) || null;
    });

    const wrap = (arr) => {
      const q = {
        sort() { return q; },
        skip() { return q; },
        limit() { return q; },
        then(resolve) { resolve(arr); },
      };
      return q;
    };

    vi.spyOn(User, 'find').mockImplementation(() => wrap(usersStore));
    vi.spyOn(User, 'countDocuments').mockImplementation(async () => usersStore.length);

    vi.spyOn(Business, 'find').mockImplementation(() =>
      wrap([
        {
          _id: bizId,
          ownerId,
          businessName: 'FreshMart Grocery',
          businessType: 'Grocery Store',
          location: 'Deraniyagala',
          toJSON() { return this; },
        },
      ])
    );
    vi.spyOn(Business, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(Product, 'find').mockImplementation(() =>
      wrap([{ _id: new mongoose.Types.ObjectId(), businessId: bizId, quantity: 5, minimumStock: 10, isArchived: false }])
    );
    vi.spyOn(FinancialTransaction, 'find').mockImplementation(() =>
      wrap([
        { businessId: bizId, type: 'INCOME', amountMinor: 48500000, amountPaidMinor: 46000000, amountDueMinor: 2500000 },
        { businessId: bizId, type: 'EXPENSE', amountMinor: 28650000, amountPaidMinor: 28650000, amountDueMinor: 0 },
      ])
    );
    vi.spyOn(StockTransaction, 'find').mockImplementation(() => wrap([]));
    vi.spyOn(MarketingPlan, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(Promotion, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(CustomerReview, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(AIRecommendation, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(AIRecommendation, 'find').mockImplementation(() => wrap([]));
    vi.spyOn(Notification, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(Notification, 'find').mockImplementation(() => wrap([]));
  });

  it('rejects non-admin OWNER users with 403 FORBIDDEN_ADMIN_ONLY', async () => {
    const res = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN_ADMIN_ONLY');
  });

  it('returns platform overview, businesses, audit feed, and protects against self-deactivation', async () => {
    const ov = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(ov.status).toBe(200);
    expect(ov.body.data.users.total).toBe(2);
    expect(ov.body.data.businesses.total).toBe(1);
    expect(ov.body.data.financial.recordedIncomeMinor).toBe(48500000);

    const bizRes = await request(app)
      .get('/api/admin/businesses')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(bizRes.status).toBe(200);
    expect(bizRes.body.data.items[0].businessName).toBe('FreshMart Grocery');

    const auditRes = await request(app)
      .get('/api/admin/audit')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);

    // Self-deactivation blocked
    const selfDeact = await request(app)
      .patch(`/api/admin/users/${adminId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(selfDeact.status).toBe(400);

    // Disable owner user succeeds
    const disableOwner = await request(app)
      .patch(`/api/admin/users/${ownerId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(disableOwner.status).toBe(200);
    expect(disableOwner.body.data.user.isActive).toBe(false);
  });
});
