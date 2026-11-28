import {
  createTransaction,
  listTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  recordPayment,
  getTransactionPayments,
  getFinanceSummary,
  getFinanceReports,
} from '../services/finance.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function list(req, res, next) {
  try {
    const result = await listTransactions(req.business._id, req.query);
    return sendSuccess(res, { items: result.items }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const transaction = await createTransaction(req.business._id, req.user._id, req.body);
    return sendSuccess(res, { transaction }, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const transaction = await getTransactionById(req.business._id, req.params.id);
    return sendSuccess(res, { transaction });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const transaction = await updateTransaction(req.business._id, req.params.id, req.body);
    return sendSuccess(res, { transaction });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const result = await deleteTransaction(req.business._id, req.params.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function addPayment(req, res, next) {
  try {
    const result = await recordPayment(
      req.business._id,
      req.user._id,
      req.params.id,
      req.body
    );
    return sendSuccess(res, result, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function listPayments(req, res, next) {
  try {
    const result = await getTransactionPayments(req.business._id, req.params.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function summary(req, res, next) {
  try {
    const result = await getFinanceSummary(req.business._id, req.query);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function reports(req, res, next) {
  try {
    const result = await getFinanceReports(req.business._id, req.query);
    if (req.query.format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
      return res.status(200).send(result.csv);
    }
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}
