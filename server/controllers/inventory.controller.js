import {
  listProducts,
  createProduct,
  getProductById,
  updateProduct,
  archiveProduct,
  recordStockMovement,
  getStockAlerts,
  getStockHistory,
} from '../services/inventory.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function list(req, res, next) {
  try {
    const result = await listProducts(req.business._id, req.query);
    return sendSuccess(res, { items: result.items, summary: result.summary }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const product = await createProduct(req.business._id, req.user._id, req.body);
    return sendSuccess(res, { product }, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const product = await getProductById(req.business._id, req.params.id);
    return sendSuccess(res, { product });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const product = await updateProduct(req.business._id, req.params.id, req.body);
    return sendSuccess(res, { product });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const result = await archiveProduct(req.business._id, req.params.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function adjustStock(req, res, next) {
  try {
    const result = await recordStockMovement(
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

export async function alerts(req, res, next) {
  try {
    const result = await getStockAlerts(req.business._id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function history(req, res, next) {
  try {
    const result = await getStockHistory(req.business._id, req.query);
    return sendSuccess(res, { items: result.items }, result.meta);
  } catch (err) {
    return next(err);
  }
}
