import { Router } from 'express';
import {
  overview,
  listUsers,
  updateUser,
  listBusinesses,
  auditFeed,
} from '../controllers/admin.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  adminListQuerySchema,
  updateAdminUserSchema,
} from '../validators/admin.validator.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', overview);
router.get('/users', validate(adminListQuerySchema, 'query'), listUsers);
router.patch('/users/:id', validate(updateAdminUserSchema), updateUser);
router.get('/businesses', validate(adminListQuerySchema, 'query'), listBusinesses);
router.get('/audit', auditFeed);

export default router;
