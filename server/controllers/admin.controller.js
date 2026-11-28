import * as adminService from '../services/admin.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function overview(_req, res, next) {
  try {
    const data = await adminService.getAdminOverview();
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function listUsers(req, res, next) {
  try {
    const result = await adminService.listAdminUsers(req.query);
    return sendSuccess(res, { items: result.items }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const user = await adminService.updateAdminUser(req.user._id, req.params.id, req.body);
    return sendSuccess(res, { user });
  } catch (err) {
    return next(err);
  }
}

export async function listBusinesses(req, res, next) {
  try {
    const result = await adminService.listAdminBusinesses(req.query);
    return sendSuccess(res, { items: result.items }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function auditFeed(_req, res, next) {
  try {
    const data = await adminService.getAdminAuditFeed();
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}
