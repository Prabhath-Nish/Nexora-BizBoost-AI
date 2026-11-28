import { Router } from 'express';
import {
  list,
  unreadCount,
  markRead,
  markAllRead,
  resolve,
} from '../controllers/notification.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  listNotificationsQuerySchema,
  markReadBodySchema,
} from '../validators/notification.validator.js';

const router = Router();

router.use(requireAuth, requireBusiness);

router.get('/', validate(listNotificationsQuerySchema, 'query'), list);
router.get('/unread-count', unreadCount);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', validate(markReadBodySchema), markRead);
router.patch('/:id/resolve', resolve);

export default router;
