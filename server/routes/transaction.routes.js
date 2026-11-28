import { Router } from 'express';
import {
  list,
  create,
  getOne,
  update,
  remove,
  addPayment,
  listPayments,
} from '../controllers/finance.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireBusiness } from '../middleware/businessScope.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
  recordPaymentSchema,
  listTransactionsQuerySchema,
} from '../validators/finance.validator.js';

const router = Router();

router.use(requireAuth, requireBusiness);

router.get('/', validate(listTransactionsQuerySchema, 'query'), list);
router.post('/', validate(createTransactionSchema), create);
router.get('/:id', getOne);
router.put('/:id', validate(updateTransactionSchema), update);
router.delete('/:id', remove);
router.post('/:id/payments', validate(recordPaymentSchema), addPayment);
router.get('/:id/payments', listPayments);

export default router;
