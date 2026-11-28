import * as notificationService from '../services/notification.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function list(req, res, next) {
  try {
    const result = await notificationService.listNotifications(req.business._id, req.query);
    return sendSuccess(
      res,
      { items: result.items, unreadCount: result.unreadCount },
      result.meta
    );
  } catch (err) {
    return next(err);
  }
}

export async function unreadCount(req, res, next) {
  try {
    const result = await notificationService.getUnreadCount(req.business._id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function markRead(req, res, next) {
  try {
    const notification = await notificationService.markNotificationRead(
      req.business._id,
      req.params.id,
      req.body?.isRead ?? true
    );
    return sendSuccess(res, { notification });
  } catch (err) {
    return next(err);
  }
}

export async function markAllRead(req, res, next) {
  try {
    const result = await notificationService.markAllNotificationsRead(req.business._id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function resolve(req, res, next) {
  try {
    const notification = await notificationService.resolveNotification(
      req.business._id,
      req.params.id
    );
    return sendSuccess(res, { notification });
  } catch (err) {
    return next(err);
  }
}
