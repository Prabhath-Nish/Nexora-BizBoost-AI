import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { Product } from '../models/Product.js';
import { MarketingPlan } from '../models/MarketingPlan.js';
import { MarketingContentDraft } from '../models/MarketingContentDraft.js';
import { Promotion } from '../models/Promotion.js';
import { CustomerReview } from '../models/CustomerReview.js';

describe('Module 5: Marketing Management', () => {
  const app = createApp();
  const userIdA = new mongoose.Types.ObjectId();
  const bizIdA = new mongoose.Types.ObjectId();
  const userIdB = new mongoose.Types.ObjectId();
  const bizIdB = new mongoose.Types.ObjectId();
  const prodIdA = new mongoose.Types.ObjectId();
  const prodIdB = new mongoose.Types.ObjectId();

  const tokenA = jwt.sign({ sub: String(userIdA) }, env.JWT_SECRET, { expiresIn: '1h' });
  const tokenB = jwt.sign({ sub: String(userIdB) }, env.JWT_SECRET, { expiresIn: '1h' });

  let plansStore = [];
  let draftsStore = [];
  let promosStore = [];
  let reviewsStore = [];

  beforeEach(() => {
    plansStore = [];
    draftsStore = [];
    promosStore = [];
    reviewsStore = [];
    vi.restoreAllMocks();

    vi.spyOn(User, 'findById').mockImplementation(async (id) => {
      if (String(id) === String(userIdA)) return { _id: userIdA, name: 'Owner A' };
      if (String(id) === String(userIdB)) return { _id: userIdB, name: 'Owner B' };
      return null;
    });

    vi.spyOn(Business, 'findOne').mockImplementation(async (q) => {
      if (String(q.ownerId) === String(userIdA)) return { _id: bizIdA, ownerId: userIdA };
      if (String(q.ownerId) === String(userIdB)) return { _id: bizIdB, ownerId: userIdB };
      return null;
    });

    vi.spyOn(Product, 'findOne').mockImplementation(async (q) => {
      if (String(q._id) === String(prodIdA) && String(q.businessId) === String(bizIdA)) {
        return { _id: prodIdA, businessId: bizIdA, name: 'Rice 5kg', isArchived: false };
      }
      if (String(q._id) === String(prodIdB) && String(q.businessId) === String(bizIdB)) {
        return { _id: prodIdB, businessId: bizIdB, name: 'Other', isArchived: false };
      }
      return null;
    });

    const mockModel = (Model, getStore, setStore) => {
      const wrapQuery = (getArr) => {
        const q = {
          sort() { return q; },
          skip() { return q; },
          limit() { return q; },
          then(resolve) { resolve(getArr()); },
        };
        return q;
      };
      const match = (item, f = {}) => {
        if (f.businessId && String(item.businessId) !== String(f.businessId)) return false;
        if (f._id && String(item._id) !== String(f._id)) return false;
        if (f.status && item.status !== f.status) return false;
        if (f.language && item.language !== f.language) return false;
        if (f.source && item.source !== f.source) return false;
        return true;
      };

      vi.spyOn(Model, 'find').mockImplementation((f = {}) =>
        wrapQuery(() => getStore().filter((i) => match(i, f)))
      );
      vi.spyOn(Model, 'countDocuments').mockImplementation(
        async (f = {}) => getStore().filter((i) => match(i, f)).length
      );
      vi.spyOn(Model, 'findOne').mockImplementation(
        async (f = {}) => getStore().find((i) => match(i, f)) || null
      );
      vi.spyOn(Model, 'create').mockImplementation(async (data) => {
        const doc = {
          _id: new mongoose.Types.ObjectId(),
          createdAt: new Date(),
          ...data,
          tasks: (data.tasks || []).map((t) => ({
            taskId: new mongoose.Types.ObjectId(),
            ...t,
          })),
          save: async () => doc,
          toJSON() {
            return { ...this };
          },
        };
        setStore([...getStore(), doc]);
        return doc;
      });
      vi.spyOn(Model, 'deleteOne').mockImplementation(async (f) => {
        setStore(getStore().filter((i) => !match(i, f)));
        return { deletedCount: 1 };
      });
    };

    mockModel(MarketingPlan, () => plansStore, (v) => { plansStore = v; });
    mockModel(MarketingContentDraft, () => draftsStore, (v) => { draftsStore = v; });
    mockModel(Promotion, () => promosStore, (v) => { promosStore = v; });
    mockModel(CustomerReview, () => reviewsStore, (v) => { reviewsStore = v; });
  });

  it('handles marketing plan CRUD, task status updates, and cross-business isolation', async () => {
    const unauth = await request(app).get('/api/marketing/plans');
    expect(unauth.status).toBe(401);

    const createRes = await request(app)
      .post('/api/marketing/plans')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        weekStarting: '2026-11-30',
        weekTheme: 'Weekend Essentials',
        language: 'English',
        tasks: [
          {
            day: 'Monday',
            title: 'Publish Rice 5kg highlight',
            platform: 'Facebook',
            durationMinutes: 10,
            content: 'Fresh rice arrived at FreshMart Grocery!',
          },
        ],
      });
    expect(createRes.status).toBe(201);
    const planId = createRes.body.data.plan._id;
    const taskId = createRes.body.data.plan.tasks[0].taskId;

    // Update individual task -> COMPLETED
    const taskRes = await request(app)
      .patch(`/api/marketing/plans/${planId}/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'COMPLETED' });
    expect(taskRes.status).toBe(200);
    expect(taskRes.body.data.task.status).toBe('COMPLETED');
    expect(taskRes.body.data.task.completedAt).toBeTruthy();

    // Cross-business blocked
    const crossRes = await request(app)
      .get(`/api/marketing/plans/${planId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(crossRes.status).toBe(404);
  });

  it('handles content draft CRUD in Sinhala/Tamil/English', async () => {
    const createRes = await request(app)
      .post('/api/marketing/drafts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        contentType: 'Promotional post',
        platform: 'WhatsApp',
        product: 'Rice 5kg',
        language: 'Sinhala',
        caption: 'දැරණියගල FreshMart Grocery වෙතින් නැවුම් සහල්!',
      });
    expect(createRes.status).toBe(201);
    const draftId = createRes.body.data.draft._id;

    const updRes = await request(app)
      .put(`/api/marketing/drafts/${draftId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ headline: 'නැවුම් සහල්' });
    expect(updRes.status).toBe(200);
    expect(updRes.body.data.draft.headline).toBe('නැවුම් සහල්');

    const delRes = await request(app)
      .delete(`/api/marketing/drafts/${draftId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(delRes.status).toBe(200);
  });

  it('calculates promotion price on server, validates discount/dates/product ownership, and approves', async () => {
    // Reject invalid discount (0%)
    const badDisc = await request(app)
      .post('/api/marketing/promotions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        productName: 'Rice 5kg',
        name: 'Bad Discount',
        originalPriceMinor: 135000,
        discountPercent: 0,
        startDate: '2026-11-28',
        endDate: '2026-11-30',
      });
    expect(badDisc.status).toBe(400);

    // Reject invalid date range
    const badDates = await request(app)
      .post('/api/marketing/promotions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        productName: 'Rice 5kg',
        name: 'Bad Dates',
        originalPriceMinor: 135000,
        discountPercent: 10,
        startDate: '2026-12-05',
        endDate: '2026-12-01',
      });
    expect(badDates.status).toBe(400);

    // Reject referencing another business's product
    const badProd = await request(app)
      .post('/api/marketing/promotions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        productId: String(prodIdB),
        productName: 'Other',
        name: 'Cross Biz Promo',
        originalPriceMinor: 100000,
        discountPercent: 10,
        startDate: '2026-11-28',
        endDate: '2026-11-30',
      });
    expect(badProd.status).toBe(404);

    // Valid AI Suggestion promotion referencing owned product
    const okPromo = await request(app)
      .post('/api/marketing/promotions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        productId: String(prodIdA),
        productName: 'Rice 5kg',
        name: 'Weekend Grocery Special',
        originalPriceMinor: 135000,
        discountPercent: 10,
        startDate: '2026-11-28',
        endDate: '2026-11-30',
        status: 'Active',
        source: 'AI Suggestion',
      });
    expect(okPromo.status).toBe(201);
    expect(okPromo.body.data.promotion.promoPriceMinor).toBe(121500);
    expect(okPromo.body.data.promotion.approvedAt).toBeNull();
    const promoId = okPromo.body.data.promotion._id;

    // Approve promotion
    const appRes = await request(app)
      .patch(`/api/marketing/promotions/${promoId}/approve`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(appRes.status).toBe(200);
    expect(appRes.body.data.promotion.source).toBe('Owner Approved');
    expect(appRes.body.data.promotion.approvedAt).toBeTruthy();
  });

  it('handles manual customer review CRUD and reply status updates', async () => {
    const revRes = await request(app)
      .post('/api/marketing/reviews')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        customerName: 'Nimal Perera',
        rating: 5,
        reviewDate: '2026-11-27',
        text: 'Great service and fresh products. Very friendly staff!',
      });
    expect(revRes.status).toBe(201);
    const revId = revRes.body.data.review._id;

    const updRes = await request(app)
      .put(`/api/marketing/reviews/${revId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        suggestedReply: 'Thank you for your kind feedback!',
        status: 'Replied',
      });
    expect(updRes.status).toBe(200);
    expect(updRes.body.data.review.status).toBe('Replied');
    expect(updRes.body.data.review.repliedAt).toBeTruthy();
  });
});
