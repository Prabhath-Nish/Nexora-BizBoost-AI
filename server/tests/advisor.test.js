import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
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

describe('Module 6: AI Business Advisor', () => {
  const app = createApp();
  const userIdA = new mongoose.Types.ObjectId();
  const bizIdA = new mongoose.Types.ObjectId();
  const userIdB = new mongoose.Types.ObjectId();
  const bizIdB = new mongoose.Types.ObjectId();

  const tokenA = 'fb-token-A';
  const tokenB = 'fb-token-B';

  let recsStore = [];

  beforeEach(() => {
    recsStore = [];
    env.GEMINI_API_KEY = '';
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
      if (String(q.ownerId) === String(userIdA)) {
        return {
          _id: bizIdA,
          ownerId: userIdA,
          businessName: 'FreshMart Grocery',
          businessType: 'Grocery Store',
          location: 'Deraniyagala',
          currency: 'LKR',
        };
      }
      if (String(q.ownerId) === String(userIdB)) {
        return { _id: bizIdB, ownerId: userIdB, businessName: 'Other Shop' };
      }
      return null;
    });

    const wrapList = (arr) => {
      const q = {
        sort() { return q; },
        skip() { return q; },
        limit() { return q; },
        then(resolve) { resolve(arr); },
      };
      return q;
    };

    vi.spyOn(Product, 'find').mockImplementation(() =>
      wrapList([
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Sugar 1kg',
          quantity: 8,
          minimumStock: 15,
          targetStock: 40,
          unit: 'pack',
        },
      ])
    );
    vi.spyOn(StockTransaction, 'find').mockImplementation(() => wrapList([]));
    vi.spyOn(FinancialTransaction, 'find').mockImplementation(() =>
      wrapList([
        {
          type: 'INCOME',
          category: 'Product Sales',
          amountMinor: 2500000,
          amountPaidMinor: 0,
          amountDueMinor: 2500000,
        },
        {
          type: 'EXPENSE',
          category: 'Stock Purchases',
          amountMinor: 16800000,
          amountPaidMinor: 16800000,
          amountDueMinor: 0,
        },
      ])
    );
    vi.spyOn(MarketingPlan, 'find').mockImplementation(() =>
      wrapList([
        {
          tasks: [{ status: 'COMPLETED' }, { status: 'PENDING' }],
        },
      ])
    );
    vi.spyOn(Promotion, 'find').mockImplementation(() => wrapList([{ status: 'Active' }]));
    vi.spyOn(CustomerReview, 'find').mockImplementation(() => wrapList([{ status: 'Pending' }]));

    const matchRec = (r, f = {}) => {
      if (f.businessId && String(r.businessId) !== String(f.businessId)) return false;
      if (f._id && String(r._id) !== String(f._id)) return false;
      if (f.category && r.category !== f.category) return false;
      if (f.priority && r.priority !== f.priority) return false;
      if (f.status && r.status !== f.status) return false;
      return true;
    };

    vi.spyOn(AIRecommendation, 'find').mockImplementation((f = {}) =>
      wrapList(recsStore.filter((r) => matchRec(r, f)))
    );
    vi.spyOn(AIRecommendation, 'countDocuments').mockImplementation(
      async (f = {}) => recsStore.filter((r) => matchRec(r, f)).length
    );
    vi.spyOn(AIRecommendation, 'findOne').mockImplementation(
      async (f = {}) => recsStore.find((r) => matchRec(r, f)) || null
    );
    vi.spyOn(AIRecommendation, 'create').mockImplementation(async (input) => {
      const rows = Array.isArray(input) ? input : [input];
      const created = rows.map((r) => {
        const doc = {
          _id: new mongoose.Types.ObjectId(),
          status: 'Active',
          createdAt: new Date(),
          ...r,
          save: async () => doc,
          toJSON() {
            return { ...this };
          },
        };
        recsStore.push(doc);
        return doc;
      });
      return Array.isArray(input) ? created : created[0];
    });
  });

  it('requires authentication and generates deterministic fallback recommendations when Gemini key is absent', async () => {
    const unauth = await request(app).get('/api/advisor/recommendations');
    expect(unauth.status).toBe(401);

    const genRes = await request(app)
      .post('/api/advisor/generate')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(genRes.status).toBe(201);
    expect(genRes.body.data.source).toBe('fallback');
    expect(genRes.body.data.recommendations.length).toBeGreaterThanOrEqual(3);
    expect(
      genRes.body.data.recommendations.some((r) => r.category === 'Inventory')
    ).toBe(true);
    expect(
      genRes.body.data.recommendations.some((r) => r.category === 'Finance')
    ).toBe(true);

    // Filter by category & priority
    const invRes = await request(app)
      .get('/api/advisor/recommendations?category=Inventory')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(invRes.status).toBe(200);
    expect(invRes.body.data.items.every((r) => r.category === 'Inventory')).toBe(true);

    // Update status
    const recId = invRes.body.data.items[0]._id;
    const patchRes = await request(app)
      .patch(`/api/advisor/recommendations/${recId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'Acknowledged' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.recommendation.status).toBe('Acknowledged');

    // Cross-business blocked
    const crossRes = await request(app)
      .get(`/api/advisor/recommendations/${recId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(crossRes.status).toBe(404);
  });

  it('uses Gemini structured JSON when valid, and falls back safely on invalid JSON or API errors', async () => {
    env.GEMINI_API_KEY = 'test-gemini-key';

    // 1. Valid Gemini JSON response
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    recommendations: [
                      {
                        category: 'Inventory',
                        priority: 'High',
                        title: 'Restock Sugar 1kg immediately',
                        explanation: 'Only 8 packs remain below the 15-pack minimum.',
                        supportingData: 'Sugar 1kg: 8/40 packs',
                        suggestedAction: 'Order 32 packs',
                        targetPage: 'stock-alerts',
                      },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const gemOk = await request(app)
      .post('/api/advisor/generate')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(gemOk.status).toBe(201);
    expect(gemOk.body.data.source).toBe('gemini');
    expect(gemOk.body.data.recommendations[0].title).toBe('Restock Sugar 1kg immediately');

    // 2. Malformed JSON from Gemini -> safe fallback
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: '{bad json' }] } }],
      }),
    });

    const gemBadJson = await request(app)
      .post('/api/advisor/generate')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(gemBadJson.status).toBe(201);
    expect(gemBadJson.body.data.source).toBe('fallback');

    // 3. Gemini HTTP 429 / failure -> safe fallback
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 429,
    });

    const gemErr = await request(app)
      .post('/api/advisor/generate')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(gemErr.status).toBe(201);
    expect(gemErr.body.data.source).toBe('fallback');
  });
});
