import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import * as firebaseConfig from '../config/firebase.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { Product } from '../models/Product.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { Notification } from '../models/Notification.js';

describe('Module 3: Inventory Management', () => {
  const app = createApp();
  const userId = new mongoose.Types.ObjectId();
  const businessId = new mongoose.Types.ObjectId();
  const token = 'firebase-token-owner';

  let productsStore = [];
  let movementsStore = [];
  let notificationsStore = [];

  beforeEach(() => {
    productsStore = [];
    movementsStore = [];
    notificationsStore = [];
    vi.restoreAllMocks();

    vi.spyOn(firebaseConfig, 'verifyFirebaseIdToken').mockResolvedValue({
      uid: 'fb-inv-owner',
      email: 'o@fm.lk',
      name: 'Owner',
    });
    vi.spyOn(User, 'findOne').mockResolvedValue({ _id: userId, firebaseUid: 'fb-inv-owner', name: 'Owner', email: 'o@fm.lk', isActive: true, save: async () => {} });
    vi.spyOn(Business, 'findOne').mockResolvedValue({ _id: businessId, ownerId: userId });

    vi.spyOn(mongoose, 'startSession').mockResolvedValue({
      withTransaction: async (fn) => fn(),
      endSession: async () => {},
    });

    const wrapQuery = (getArr) => {
      const q = {
        sort() {
          return q;
        },
        skip() {
          return q;
        },
        limit() {
          return q;
        },
        populate() {
          return q;
        },
        then(resolve) {
          resolve(getArr());
        },
      };
      return q;
    };

    vi.spyOn(Product, 'find').mockImplementation((filter = {}) =>
      wrapQuery(() =>
        productsStore.filter((p) => {
          if (filter.businessId && String(p.businessId) !== String(filter.businessId)) return false;
          if (filter.isArchived !== undefined && p.isArchived !== filter.isArchived) return false;
          if (filter.$expr && filter.$expr.$lte) {
            return p.quantity <= p.minimumStock;
          }
          return true;
        })
      )
    );

    vi.spyOn(Product, 'countDocuments').mockImplementation(
      async (filter = {}) =>
        productsStore.filter((p) =>
          filter.isArchived !== undefined ? p.isArchived === filter.isArchived : true
        ).length
    );

    vi.spyOn(Product, 'findOne').mockImplementation(async (query) => {
      return (
        productsStore.find((p) => {
          if (query._id && String(p._id) !== String(query._id)) return false;
          if (query.businessId && String(p.businessId) !== String(query.businessId)) return false;
          if (query.SKU && p.SKU !== query.SKU) return false;
          if (query.isArchived !== undefined && p.isArchived !== query.isArchived) return false;
          return true;
        }) || null
      );
    });

    vi.spyOn(Product, 'create').mockImplementation(async (data) => {
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        isArchived: false,
        archivedAt: null,
        ...data,
        save: async () => doc,
        toJSON() {
          return { ...this };
        },
      };
      productsStore.push(doc);
      return doc;
    });

    vi.spyOn(StockTransaction, 'create').mockImplementation(async (input) => {
      const rows = Array.isArray(input) ? input : [input];
      const created = rows.map((r) => {
        const doc = {
          _id: new mongoose.Types.ObjectId(),
          createdAt: new Date(),
          ...r,
          toJSON() {
            return { ...this };
          },
        };
        movementsStore.push(doc);
        return doc;
      });
      return Array.isArray(input) ? created : created[0];
    });

    vi.spyOn(StockTransaction, 'find').mockImplementation(() => wrapQuery(() => movementsStore));
    vi.spyOn(StockTransaction, 'countDocuments').mockImplementation(async () => movementsStore.length);

    vi.spyOn(Notification, 'findOne').mockImplementation(async (q) => {
      return (
        notificationsStore.find(
          (n) =>
            String(n.businessId) === String(q.businessId) &&
            n.dedupeKey === q.dedupeKey &&
            n.isResolved === q.isResolved
        ) || null
      );
    });

    vi.spyOn(Notification, 'create').mockImplementation(async (input) => {
      const rows = Array.isArray(input) ? input : [input];
      const created = rows.map((r) => {
        const doc = {
          _id: new mongoose.Types.ObjectId(),
          ...r,
          save: async () => doc,
        };
        notificationsStore.push(doc);
        return doc;
      });
      return Array.isArray(input) ? created : created[0];
    });

    vi.spyOn(Notification, 'countDocuments').mockImplementation(
      async (q) => notificationsStore.filter((n) => n.isResolved === q.isResolved).length
    );
  });

  it('creates product, prevents duplicate SKU, blocks direct quantity PUT, and soft-archives', async () => {
    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Sugar 1kg',
        category: 'Grains & Staples',
        SKU: 'PRD002',
        unit: 'pack',
        purchasePriceMinor: 24000,
        sellingPriceMinor: 29000,
        quantity: 20,
        minimumStock: 15,
        targetStock: 40,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.product.SKU).toBe('PRD002');
    expect(movementsStore.length).toBe(1);
    const productId = createRes.body.data.product._id;

    // Duplicate SKU -> 409
    const dupRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Sugar Copy',
        category: 'Grains & Staples',
        SKU: 'prd002',
        unit: 'pack',
        purchasePriceMinor: 24000,
        sellingPriceMinor: 29000,
        quantity: 5,
      });
    expect(dupRes.status).toBe(409);

    // Direct quantity edit via PUT -> 400
    const badPut = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ quantity: 999 });
    expect(badPut.status).toBe(400);

    // Valid metadata update
    const okPut = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ sellingPriceMinor: 30000 });
    expect(okPut.status).toBe(200);
    expect(okPut.body.data.product.sellingPriceMinor).toBe(30000);

    // Soft archive
    const delRes = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.data.archived).toBe(true);

    const listRes = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items.length).toBe(0);
  });

  it('handles atomic stock IN/OUT, prevents negative stock, deduplicates & resolves alerts', async () => {
    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Sugar 1kg',
        category: 'Grains & Staples',
        SKU: 'PRD002',
        unit: 'pack',
        purchasePriceMinor: 24000,
        sellingPriceMinor: 29000,
        quantity: 20,
        minimumStock: 15,
        targetStock: 40,
      });
    const productId = createRes.body.data.product._id;

    // Stock OUT dropping below minimum (20 - 12 = 8 <= 15) -> creates 1 low-stock alert
    const out1 = await request(app)
      .post(`/api/products/${productId}/stock`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'OUT', quantity: 12, reason: 'Retail sales' });

    expect(out1.status).toBe(201);
    expect(out1.body.data.product.quantity).toBe(8);
    expect(out1.body.data.product.stockStatus).toBe('Low Stock');
    expect(notificationsStore.filter((n) => !n.isResolved).length).toBe(1);

    // Another OUT (8 - 2 = 6 <= 15) -> deduplicates active alert (still 1 active)
    await request(app)
      .post(`/api/products/${productId}/stock`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'OUT', quantity: 2, reason: 'Retail sales' });
    expect(notificationsStore.filter((n) => !n.isResolved).length).toBe(1);

    // Insufficient stock (6 - 10 < 0) -> 400
    const badOut = await request(app)
      .post(`/api/products/${productId}/stock`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'OUT', quantity: 10 });
    expect(badOut.status).toBe(400);
    expect(badOut.body.error.code).toBe('INSUFFICIENT_STOCK');

    // Alerts endpoint
    const alertsRes = await request(app)
      .get('/api/inventory/alerts')
      .set('Authorization', `Bearer ${token}`);
    expect(alertsRes.status).toBe(200);
    expect(alertsRes.body.data.alerts[0].suggestedReorderQty).toBe(34);

    // Restock IN (6 + 34 = 40 > 15) -> resolves alert
    const restockRes = await request(app)
      .post(`/api/products/${productId}/stock`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'IN', quantity: 34, reason: 'Supplier restock' });
    expect(restockRes.status).toBe(201);
    expect(restockRes.body.data.product.stockStatus).toBe('In Stock');
    expect(notificationsStore.filter((n) => !n.isResolved).length).toBe(0);
    expect(notificationsStore.filter((n) => n.isResolved).length).toBe(1);

    // History endpoint
    const histRes = await request(app)
      .get('/api/inventory/history')
      .set('Authorization', `Bearer ${token}`);
    expect(histRes.status).toBe(200);
    expect(histRes.body.data.items.length).toBe(4);
  });
});
