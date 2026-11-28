import mongoose from 'mongoose';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { Payment } from '../models/Payment.js';
import { AppError } from '../utils/AppError.js';
import {
  buildDateRangeFilter,
  buildPaginationMeta,
  colomboDateBoundary,
} from '../utils/queryParams.js';
import { fromMinorUnits } from '../utils/money.js';

export function derivePaymentState(amountMinor, amountPaidMinor) {
  const amountDueMinor = amountMinor - amountPaidMinor;
  let paymentStatus = 'PARTIAL';
  if (amountDueMinor === 0) paymentStatus = 'PAID';
  else if (amountPaidMinor === 0) paymentStatus = 'UNPAID';
  return { amountDueMinor, paymentStatus };
}

function parseTransactionDate(dateInput) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return colomboDateBoundary(dateInput, false);
  }
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    throw new AppError('Invalid transactionDate format', 400, 'INVALID_DATE');
  }
  return d;
}

export async function createTransaction(businessId, userId, payload) {
  const amountPaidMinor =
    payload.amountPaidMinor !== undefined ? payload.amountPaidMinor : payload.amountMinor;

  if (amountPaidMinor > payload.amountMinor) {
    throw new AppError(
      'Initial paid amount cannot exceed transaction amount',
      400,
      'OVERPAYMENT_NOT_ALLOWED'
    );
  }

  const { amountDueMinor, paymentStatus } = derivePaymentState(
    payload.amountMinor,
    amountPaidMinor
  );
  const transactionDate = parseTransactionDate(payload.transactionDate);

  const session = await mongoose.startSession();
  let createdTx;

  try {
    await session.withTransaction(async () => {
      const [tx] = await FinancialTransaction.create(
        [
          {
            businessId,
            type: payload.type,
            category: payload.category,
            amountMinor: payload.amountMinor,
            amountPaidMinor,
            amountDueMinor,
            paymentStatus,
            paymentMethod: payload.paymentMethod,
            transactionDate,
            description: payload.description,
            notes: payload.notes || '',
          },
        ],
        { session }
      );

      if (amountPaidMinor > 0) {
        await Payment.create(
          [
            {
              businessId,
              transactionId: tx._id,
              amountMinor: amountPaidMinor,
              paymentMethod: payload.paymentMethod,
              paymentDate: transactionDate,
              createdBy: userId,
            },
          ],
          { session }
        );
      }

      createdTx = tx.toJSON();
    });
  } finally {
    await session.endSession();
  }

  return createdTx;
}

export async function listTransactions(businessId, query) {
  const filter = { businessId };
  if (query.type) filter.type = query.type;
  if (query.paymentStatus) filter.paymentStatus = query.paymentStatus;
  if (query.category) filter.category = query.category;

  const dateFilter = buildDateRangeFilter(query.from, query.to);
  if (dateFilter) filter.transactionDate = dateFilter;

  if (query.search) {
    const regex = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ description: regex }, { category: regex }];
  }

  const skip = (query.page - 1) * query.limit;
  const sortField = query.sortBy || 'transactionDate';
  const sortDir = query.sortOrder === 'asc' ? 1 : -1;

  const [items, total] = await Promise.all([
    FinancialTransaction.find(filter)
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(query.limit),
    FinancialTransaction.countDocuments(filter),
  ]);

  return {
    items: items.map((t) => t.toJSON()),
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function getTransactionById(businessId, transactionId) {
  const tx = await FinancialTransaction.findOne({ _id: transactionId, businessId });
  if (!tx) {
    throw new AppError('Transaction not found', 404, 'TRANSACTION_NOT_FOUND');
  }
  return tx.toJSON();
}

export async function updateTransaction(businessId, transactionId, payload) {
  const tx = await FinancialTransaction.findOne({ _id: transactionId, businessId });
  if (!tx) {
    throw new AppError('Transaction not found', 404, 'TRANSACTION_NOT_FOUND');
  }

  const nextAmountMinor =
    payload.amountMinor !== undefined ? payload.amountMinor : tx.amountMinor;

  if (nextAmountMinor < tx.amountPaidMinor) {
    throw new AppError(
      'Transaction amount cannot be less than already paid amount',
      400,
      'AMOUNT_BELOW_PAID'
    );
  }

  if (payload.transactionDate) {
    tx.transactionDate = parseTransactionDate(payload.transactionDate);
  }

  const { transactionDate: _ignored, ...rest } = payload;
  Object.assign(tx, rest);

  const { amountDueMinor, paymentStatus } = derivePaymentState(
    tx.amountMinor,
    tx.amountPaidMinor
  );
  tx.amountDueMinor = amountDueMinor;
  tx.paymentStatus = paymentStatus;

  await tx.save();
  return tx.toJSON();
}

export async function deleteTransaction(businessId, transactionId) {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const tx = await FinancialTransaction.findOne(
        { _id: transactionId, businessId },
        null,
        { session }
      );
      if (!tx) {
        throw new AppError('Transaction not found', 404, 'TRANSACTION_NOT_FOUND');
      }
      await Payment.deleteMany({ businessId, transactionId: tx._id }, { session });
      await FinancialTransaction.deleteOne({ _id: tx._id, businessId }, { session });
    });
  } finally {
    await session.endSession();
  }

  return { deleted: true, transactionId };
}

export async function recordPayment(businessId, userId, transactionId, payload) {
  const session = await mongoose.startSession();
  let result;

  try {
    await session.withTransaction(async () => {
      const tx = await FinancialTransaction.findOne(
        { _id: transactionId, businessId },
        null,
        { session }
      );
      if (!tx) {
        throw new AppError('Transaction not found', 404, 'TRANSACTION_NOT_FOUND');
      }

      if (payload.amountMinor > tx.amountDueMinor) {
        throw new AppError(
          `Payment exceeds remaining due amount (${tx.amountDueMinor} minor units)`,
          400,
          'OVERPAYMENT_NOT_ALLOWED'
        );
      }

      const paymentDate = payload.paymentDate
        ? parseTransactionDate(payload.paymentDate)
        : new Date();

      const [payment] = await Payment.create(
        [
          {
            businessId,
            transactionId: tx._id,
            amountMinor: payload.amountMinor,
            paymentMethod: payload.paymentMethod,
            paymentDate,
            createdBy: userId,
          },
        ],
        { session }
      );

      tx.amountPaidMinor += payload.amountMinor;
      const { amountDueMinor, paymentStatus } = derivePaymentState(
        tx.amountMinor,
        tx.amountPaidMinor
      );
      tx.amountDueMinor = amountDueMinor;
      tx.paymentStatus = paymentStatus;
      await tx.save({ session });

      result = {
        transaction: tx.toJSON(),
        payment: payment.toJSON(),
      };
    });
  } finally {
    await session.endSession();
  }

  return result;
}

export async function getTransactionPayments(businessId, transactionId) {
  const tx = await FinancialTransaction.findOne({ _id: transactionId, businessId });
  if (!tx) {
    throw new AppError('Transaction not found', 404, 'TRANSACTION_NOT_FOUND');
  }

  const payments = await Payment.find({ businessId, transactionId })
    .populate('createdBy', 'name email')
    .sort({ paymentDate: -1, createdAt: -1 });

  return {
    transaction: tx.toJSON(),
    payments: payments.map((p) => p.toJSON()),
  };
}

export function computeFinanceSummaryFromList(transactions) {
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

  return {
    recordedIncomeMinor,
    cashReceivedMinor,
    outstandingPaymentsMinor,
    recordedExpensesMinor,
    netRecordedAmountMinor: recordedIncomeMinor - recordedExpensesMinor,
    disclaimer:
      'Net recorded amount equals recorded income minus recorded expenses and is not certified accounting profit.',
  };
}

export async function getFinanceSummary(businessId, query) {
  const filter = { businessId };
  const dateFilter = buildDateRangeFilter(query.from, query.to);
  if (dateFilter) filter.transactionDate = dateFilter;

  const transactions = await FinancialTransaction.find(filter);
  return computeFinanceSummaryFromList(transactions);
}

function getColomboTodayYMD() {
  const nowColombo = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return nowColombo.toISOString().slice(0, 10);
}

function resolveReportRange(period, from, to) {
  if (period === 'custom' || (from && to)) {
    return { from, to };
  }
  const today = getColomboTodayYMD();
  if (period === 'daily') {
    return { from: today, to: today };
  }
  if (period === 'weekly') {
    const start = new Date(Date.now() + 5.5 * 60 * 60 * 1000 - 6 * 86400000)
      .toISOString()
      .slice(0, 10);
    return { from: start, to: today };
  }
  // monthly
  return { from: `${today.slice(0, 7)}-01`, to: today };
}

function escapeCsv(val) {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function getFinanceReports(businessId, query) {
  const range = resolveReportRange(query.period, query.from, query.to);
  const filter = { businessId };
  const dateFilter = buildDateRangeFilter(range.from, range.to);
  if (dateFilter) filter.transactionDate = dateFilter;

  const transactions = await FinancialTransaction.find(filter).sort({ transactionDate: -1 });
  const summary = computeFinanceSummaryFromList(transactions);

  const incomeBreakdownMap = {};
  const expenseBreakdownMap = {};

  for (const tx of transactions) {
    const target = tx.type === 'INCOME' ? incomeBreakdownMap : expenseBreakdownMap;
    target[tx.category] = (target[tx.category] || 0) + tx.amountMinor;
  }

  const incomeBreakdown = Object.entries(incomeBreakdownMap).map(([category, amountMinor]) => ({
    category,
    amountMinor,
  }));
  const expenseBreakdown = Object.entries(expenseBreakdownMap).map(([category, amountMinor]) => ({
    category,
    amountMinor,
  }));

  if (query.format === 'csv') {
    const header = [
      'Date',
      'Type',
      'Category',
      'Description',
      'Amount (LKR)',
      'Paid (LKR)',
      'Due (LKR)',
      'Status',
      'Method',
    ].join(',');
    const rows = transactions.map((t) =>
      [
        new Date(t.transactionDate).toISOString().slice(0, 10),
        t.type,
        escapeCsv(t.category),
        escapeCsv(t.description),
        fromMinorUnits(t.amountMinor).toFixed(2),
        fromMinorUnits(t.amountPaidMinor).toFixed(2),
        fromMinorUnits(t.amountDueMinor).toFixed(2),
        t.paymentStatus,
        escapeCsv(t.paymentMethod),
      ].join(',')
    );
    return {
      csv: [header, ...rows].join('\n'),
      filename: `bizboost-finance-${range.from || 'all'}-to-${range.to || 'all'}.csv`,
    };
  }

  return {
    period: query.period,
    range,
    summary,
    incomeBreakdown,
    expenseBreakdown,
    transactions: transactions.map((t) => t.toJSON()),
  };
}
