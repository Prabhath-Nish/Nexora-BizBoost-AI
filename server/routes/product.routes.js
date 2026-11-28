import { Router } from 'express';
import {
  list,
  create,
  getOne,
  update,
  remove,
  adjustStock,
} from '../controllers/inventory.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
  stockMovementSchema,
} from '../validators/inventory.validator.js';

const router = Router();

router.use(requireAuth, requireBusiness);

router.get('/', validate(listProductsQuerySchema, 'query'), list);
router.post('/', validate(createProductSchema), create);
router.get('/:id', getOne);
router.put('/:id', validate(updateProductSchema), update);
router.delete('/:id', remove);
router.post('/:id/stock', validate(stockMovementSchema), adjustStock);

export default router;
