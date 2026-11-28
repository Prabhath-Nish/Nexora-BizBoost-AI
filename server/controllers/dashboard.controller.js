import * as dashboardService from '../services/dashboard.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function overview(req, res, next) {
  try {
    const data = await dashboardService.getDashboardOverview(req.business._id, req.query);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function financialSummary(req, res, next) {
  try {
    const data = await dashboardService.getDashboardFinancialSummary(
      req.business._id,
      req.query
    );
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function inventorySummary(req, res, next) {
  try {
    const data = await dashboardService.getDashboardInventorySummary(req.business._id);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function marketingSummary(req, res, next) {
  try {
    const data = await dashboardService.getDashboardMarketingSummary(req.business._id);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function financialAnalytics(req, res, next) {
  try {
    const data = await dashboardService.getFinancialAnalytics(req.business._id, req.query);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function inventoryAnalytics(req, res, next) {
  try {
    const data = await dashboardService.getInventoryAnalytics(req.business._id);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function marketingAnalytics(req, res, next) {
  try {
    const data = await dashboardService.getMarketingAnalytics(req.business._id);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}
