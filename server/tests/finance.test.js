import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import * as firebaseConfig from '../config/firebase.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { Payment } from '../models/Payment.js';

describe('Module 4: Financial Management & Payment History', () => {
  const app = createApp();
  const userIdA = new mongoose.Types.ObjectId();
  const bizIdA = new mongoose.Types.ObjectId();
  const userIdB = new mongoose.Types.ObjectId();
  const bizIdB = new mongoose.Types.ObjectId();

  const tokenA = 'fb-token-A';
  const tokenB = 'fb-token-B';

  let txStore = [];
  let paymentStore = [];

  beforeEach(() => {
    txStore = [];
    paymentStore = [];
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

    const matchTxFilter = (t, f = {}) => {
      if (f.businessId && String(t.businessId) !== String(f.businessId)) return false;
      if (f._id && String(t._id) !== String(f._id)) return false;
      if (f.type && t.type !== f.type) return false;
      if (f.paymentStatus && t.paymentStatus !== f.paymentStatus) return false;
      if (f.transactionDate) {
        const d = new Date(t.transactionDate).getTime();
        if (f.transactionDate.$gte && d < f.transactionDate.$gte.getTime()) return false;
        if (f.transactionDate.$lte && d > f.transactionDate.$lte.getTime()) return false;
      }
      return true;
    };

    vi.spyOn(FinancialTransaction, 'find').mockImplementation((f = {}) =>
      wrapQuery(() => txStore.filter((t) => matchTxFilter(t, f)))
    );

    vi.spyOn(FinancialTransaction, 'countDocuments').mockImplementation(
      async (f = {}) => txStore.filter((t) => matchTxFilter(t, f)).length
    );

    vi.spyOn(FinancialTransaction, 'findOne').mockImplementation(async (f = {}) => {
      return txStore.find((t) => matchTxFilter(t, f)) || null;
    });

    vi.spyOn(FinancialTransaction, 'create').mockImplementation(async (input) => {
      const rows = Array.isArray(input) ? input : [input];
      const created = rows.map((r) => {
        const doc = {
          _id: new mongoose.Types.ObjectId(),
          createdAt: new Date(),
          ...r,
          save: async () => doc,
          toJSON() {
            return { ...this };
          },
        };
        txStore.push(doc);
        return doc;
      });
      return Array.isArray(input) ? created : created[0];
    });

    vi.spyOn(FinancialTransaction, 'deleteOne').mockImplementation(async (f) => {
      txStore = txStore.filter((t) => !matchTxFilter(t, f));
      return { deletedCount: 1 };
    });

    vi.spyOn(Payment, 'create').mockImplementation(async (input) => {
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
        paymentStore.push(doc);
        return doc;
      });
      return Array.isArray(input) ? created : created[0];
    });

    vi.spyOn(Payment, 'find').mockImplementation((f = {}) =>
      wrapQuery(() =>
        paymentStore.filter(
          (p) =>
            String(p.businessId) === String(f.businessId) &&
            String(p.transactionId) === String(f.transactionId)
        )
      )
    );

    vi.spyOn(Payment, 'deleteMany').mockImplementation(async (f) => {
      paymentStore = paymentStore.filter(
        (p) => String(p.transactionId) !== String(f.transactionId)
      );
      return { deletedCount: 1 };
    });
  });

  it('handles income, expense, partial & full payments, overpayment rejection, and history', async () => {
    // 1. Unpaid income (LKR 25,000 = 2,500,000 minor)
    const incRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        type: 'INCOME',
        category: 'Product Sales',
        amountMinor: 2500000,
        amountPaidMinor: 0,
        paymentMethod: 'Bank Transfer',
        transactionDate: '2026-11-28',
        description: 'Credit grocery order',
      });
    expect(incRes.status).toBe(201);
    expect(incRes.body.data.transaction.paymentStatus).toBe('UNPAID');
    expect(incRes.body.data.transaction.amountDueMinor).toBe(2500000);
    const txId = incRes.body.data.transaction._id;

    // 2. Partial payment (LKR 10,000 = 1,000,000 minor)
    const pay1 = await request(app)
      .post(`/api/transactions/${txId}/payments`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amountMinor: 1000000, paymentMethod: 'Cash' });
    expect(pay1.status).toBe(201);
    expect(pay1.body.data.transaction.paymentStatus).toBe('PARTIAL');
    expect(pay1.body.data.transaction.amountPaidMinor).toBe(1000000);
    expect(pay1.body.data.transaction.amountDueMinor).toBe(1500000);

    // 3. Overpayment rejected (2,000,000 > 1,500,000 due)
    const overPay = await request(app)
      .post(`/api/transactions/${txId}/payments`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amountMinor: 2000000, paymentMethod: 'Cash' });
    expect(overPay.status).toBe(400);
    expect(overPay.body.error.code).toBe('OVERPAYMENT_NOT_ALLOWED');

    // 4. Full remaining payment (1,500,000)
    const pay2 = await request(app)
      .post(`/api/transactions/${txId}/payments`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amountMinor: 1500000, paymentMethod: 'Bank Transfer' });
    expect(pay2.status).toBe(201);
    expect(pay2.body.data.transaction.paymentStatus).toBe('PAID');
    expect(pay2.body.data.transaction.amountDueMinor).toBe(0);

    // 5. Payment history has 2 records
    const histRes = await request(app)
      .get(`/api/transactions/${txId}/payments`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(histRes.status).toBe(200);
    expect(histRes.body.data.payments.length).toBe(2);

    // 6. Business ownership protection: Business B cannot access Business A's transaction
    const otherRes = await request(app)
      .get(`/api/transactions/${txId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(otherRes.status).toBe(404);
  });

  it('computes accurate financial summary, date filtering, updates, deletes, and CSV reports', async () => {
    // Income: LKR 485,000 recorded, LKR 460,000 paid, LKR 25,000 unpaid
    await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        type: 'INCOME',
        category: 'Product Sales',
        amountMinor: 46000000,
        paymentMethod: 'Cash',
        transactionDate: '2026-11-28',
        description: 'Counter sales',
      });

    const unpaidRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        type: 'INCOME',
        category: 'Other Income',
        amountMinor: 2500000,
        amountPaidMinor: 0,
        paymentMethod: 'Bank Transfer',
        transactionDate: '2026-11-28',
        description: 'Canteen credit',
      });

    // Expense: LKR 286,500
    const expRes = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        type: 'EXPENSE',
        category: 'Stock Purchases',
        amountMinor: 28650000,
        paymentMethod: 'Bank Transfer',
        transactionDate: '2026-11-27',
        description: 'Wholesale rice & sugar',
      });
    expect(expRes.status).toBe(201);

    // Summary check
    const sumRes = await request(app)
      .get('/api/finance/summary?from=2026-11-01&to=2026-11-30')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(sumRes.status).toBe(200);
    expect(sumRes.body.data).toMatchObject({
      recordedIncomeMinor: 48500000,
      cashReceivedMinor: 46000000,
      outstandingPaymentsMinor: 2500000,
      recordedExpensesMinor: 28650000,
      netRecordedAmountMinor: 19850000,
    });

    // Date filter excluding Nov 27
    const nov28Sum = await request(app)
      .get('/api/finance/summary?from=2026-11-28&to=2026-11-28')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(nov28Sum.body.data.recordedExpensesMinor).toBe(0);

    // CSV report
    const csvRes = await request(app)
      .get('/api/finance/reports?period=custom&from=2026-11-01&to=2026-11-30&format=csv')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Counter sales');

    // Update & delete transaction
    const updRes = await request(app)
      .put(`/api/transactions/${unpaidRes.body.data.transaction._id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ description: 'Updated canteen credit' });
    expect(updRes.status).toBe(200);
    expect(updRes.body.data.transaction.description).toBe('Updated canteen credit');

    const delRes = await request(app)
      .delete(`/api/transactions/${expRes.body.data.transaction._id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(delRes.status).toBe(200);
  });
});
