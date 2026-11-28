import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { StockTransaction } from '../models/StockTransaction.js';
import { Notification } from '../models/Notification.js';
import { AppError } from '../utils/AppError.js';
import { buildDateRangeFilter, buildPaginationMeta } from '../utils/queryParams.js';

export function computeStockStatus(product) {
  if (product.quantity <= 0) return 'Out of Stock';
  if (product.quantity <= product.minimumStock) return 'Low Stock';
  return 'In Stock';
}

export async function syncStockNotification(businessId, product, session = null) {
  const dedupeKey = `STOCK:${product._id}`;
  const opts = session ? { session } : {};

  if (product.quantity <= product.minimumStock) {
    const isOut = product.quantity <= 0;
    const type = isOut ? 'OUT_OF_STOCK' : 'LOW_STOCK';
    const severity = isOut ? 'Critical' : 'Warning';
    const title = isOut
      ? `${product.name} is Out of Stock`
      : `${product.name} is below minimum stock`;
    const suggested = Math.max(0, product.targetStock - product.quantity);
    const message = isOut
      ? `Current stock is 0 ${product.unit} (minimum: ${product.minimumStock}). Suggested reorder: ${suggested}.`
      : `${product.quantity} ${product.unit} remaining (minimum: ${product.minimumStock}). Suggested reorder: ${suggested}.`;

    const existingActive = await Notification.findOne(
      { businessId, dedupeKey, isResolved: false },
      null,
      opts
    );

    if (existingActive) {
      existingActive.type = type;
      existingActive.severity = severity;
      existingActive.title = title;
      existingActive.message = message;
      await existingActive.save(opts);
      return existingActive;
    }

    const [created] = await Notification.create(
      [
        {
          businessId,
          type,
          severity,
          title,
          message,
          productId: product._id,
          dedupeKey,
          isRead: false,
          isResolved: false,
        },
      ],
      opts
    );
    return created;
  }

  // Replenished above minimum threshold -> resolve any active alert
  const activeAlert = await Notification.findOne(
    { businessId, dedupeKey, isResolved: false },
    null,
    opts
  );
  if (activeAlert) {
    activeAlert.isResolved = true;
    activeAlert.resolvedAt = new Date();
    await activeAlert.save(opts);
  }
  return null;
}

export async function listProducts(businessId, query) {
  const filter = { businessId };
  if (!query.includeArchived) {
    filter.isArchived = false;
  }
  if (query.category && query.category !== 'All') {
    filter.category = query.category;
  }
  if (query.search) {
    const regex = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { SKU: regex }];
  }
  if (query.stockStatus === 'Out of Stock') {
    filter.quantity = { $lte: 0 };
  } else if (query.stockStatus === 'Low Stock') {
    filter.$expr = {
      $and: [{ $gt: ['$quantity', 0] }, { $lte: ['$quantity', '$minimumStock'] }],
    };
  } else if (query.stockStatus === 'In Stock') {
    filter.$expr = { $gt: ['$quantity', '$minimumStock'] };
  }

  const allowedSortFields = new Set([
    'name',
    'quantity',
    'sellingPriceMinor',
    'purchasePriceMinor',
    'createdAt',
  ]);
  const sortField = allowedSortFields.has(query.sortBy) ? query.sortBy : 'name';
  const sortDir = query.sortOrder === 'desc' && query.sortBy ? -1 : 1;

  const skip = (query.page - 1) * query.limit;

  const [items, total, activeAll] = await Promise.all([
    Product.find(filter)
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(query.limit),
    Product.countDocuments(filter),
    Product.find({ businessId, isArchived: false }),
  ]);

  const summary = {
    totalProducts: activeAll.length,
    inStockCount: activeAll.filter((p) => p.quantity > p.minimumStock).length,
    lowStockCount: activeAll.filter((p) => p.quantity > 0 && p.quantity <= p.minimumStock).length,
    outOfStockCount: activeAll.filter((p) => p.quantity <= 0).length,
    totalInventoryValueMinor: activeAll.reduce(
      (sum, p) => sum + Math.max(0, p.quantity) * p.purchasePriceMinor,
      0
    ),
  };

  return {
    items: items.map((p) => ({
      ...p.toJSON(),
      stockStatus: computeStockStatus(p),
    })),
    summary,
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function createProduct(businessId, userId, payload) {
  const existingSku = await Product.findOne({ businessId, SKU: payload.SKU });
  if (existingSku) {
    throw new AppError(`SKU "${payload.SKU}" already exists for this business`, 409, 'DUPLICATE_SKU');
  }

  const product = await Product.create({
    ...payload,
    businessId,
  });

  if (product.quantity > 0) {
    await StockTransaction.create({
      businessId,
      productId: product._id,
      type: 'IN',
      quantity: product.quantity,
      previousStock: 0,
      updatedStock: product.quantity,
      reason: 'Initial stock on product creation',
      createdBy: userId,
    });
  }

  await syncStockNotification(businessId, product);

  return {
    ...product.toJSON(),
    stockStatus: computeStockStatus(product),
  };
}

export async function getProductById(businessId, productId) {
  const product = await Product.findOne({ _id: productId, businessId });
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }
  return {
    ...product.toJSON(),
    stockStatus: computeStockStatus(product),
  };
}

export async function updateProduct(businessId, productId, payload) {
  const product = await Product.findOne({ _id: productId, businessId, isArchived: false });
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  if (payload.SKU && payload.SKU !== product.SKU) {
    const dup = await Product.findOne({ businessId, SKU: payload.SKU });
    if (dup) {
      throw new AppError(`SKU "${payload.SKU}" already exists`, 409, 'DUPLICATE_SKU');
    }
  }

  Object.assign(product, payload);
  await product.save();
  await syncStockNotification(businessId, product);

  return {
    ...product.toJSON(),
    stockStatus: computeStockStatus(product),
  };
}

export async function archiveProduct(businessId, productId) {
  const product = await Product.findOne({ _id: productId, businessId, isArchived: false });
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  product.isArchived = true;
  product.archivedAt = new Date();
  await product.save();

  return { archived: true, productId: product._id };
}

export async function recordStockMovement(businessId, userId, productId, payload) {
  const session = await mongoose.startSession();
  let result;

  try {
    await session.withTransaction(async () => {
      const product = await Product.findOne(
        { _id: productId, businessId, isArchived: false },
        null,
        { session }
      );
      if (!product) {
        throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
      }

      const previousStock = product.quantity;
      const dir =
        payload.type === 'IN'
          ? 'IN'
          : payload.type === 'OUT'
          ? 'OUT'
          : payload.direction || 'OUT';

      const delta = dir === 'IN' ? payload.quantity : -payload.quantity;
      const updatedStock = previousStock + delta;

      if (updatedStock < 0) {
        throw new AppError(
          `Insufficient stock. Current stock is ${previousStock} ${product.unit}.`,
          400,
          'INSUFFICIENT_STOCK'
        );
      }

      product.quantity = updatedStock;
      await product.save({ session });

      const [movement] = await StockTransaction.create(
        [
          {
            businessId,
            productId: product._id,
            type: payload.type,
            quantity: payload.quantity,
            previousStock,
            updatedStock,
            reason: payload.reason || `Stock ${payload.type}`,
            createdBy: userId,
          },
        ],
        { session }
      );

      await syncStockNotification(businessId, product, session);

      result = {
        product: {
          ...product.toJSON(),
          stockStatus: computeStockStatus(product),
        },
        transaction: movement.toJSON(),
      };
    });
  } finally {
    await session.endSession();
  }

  return result;
}

export async function getStockAlerts(businessId) {
  const [lowProducts, resolvedCount] = await Promise.all([
    Product.find({
      businessId,
      isArchived: false,
      $expr: { $lte: ['$quantity', '$minimumStock'] },
    }).sort({ quantity: 1 }),
    Notification.countDocuments({
      businessId,
      type: { $in: ['LOW_STOCK', 'OUT_OF_STOCK'] },
      isResolved: true,
    }),
  ]);

  const alerts = lowProducts.map((p) => {
    const suggestedReorderQty = Math.max(0, p.targetStock - p.quantity);
    const status = computeStockStatus(p);
    return {
      productId: p._id,
      name: p.name,
      SKU: p.SKU,
      unit: p.unit,
      currentStock: p.quantity,
      minimumStock: p.minimumStock,
      targetStock: p.targetStock,
      suggestedReorderQty,
      status,
      priority: p.quantity <= 0 ? 'Critical' : 'Warning',
      recommendation:
        p.quantity <= 0
          ? `Out of stock. Replenish ${suggestedReorderQty} ${p.unit} to reach target stock.`
          : `Stock is below the minimum level. Consider replenishing ${suggestedReorderQty} ${p.unit} to reach your target stock.`,
    };
  });

  return {
    summary: {
      criticalAlerts: alerts.filter((a) => a.currentStock <= 0).length,
      lowStock: alerts.filter((a) => a.currentStock > 0).length,
      outOfStock: alerts.filter((a) => a.currentStock <= 0).length,
      resolvedAlerts: resolvedCount,
    },
    alerts,
  };
}

export async function getStockHistory(businessId, query) {
  const filter = { businessId };
  if (query.productId) filter.productId = query.productId;
  if (query.type) filter.type = query.type;

  const dateFilter = buildDateRangeFilter(query.from, query.to);
  if (dateFilter) filter.createdAt = dateFilter;

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    StockTransaction.find(filter)
      .populate('productId', 'name SKU unit')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
    StockTransaction.countDocuments(filter),
  ]);

  return {
    items: items.map((m) => m.toJSON()),
    meta: buildPaginationMeta(query.page, query.limit, total),
  };
}
