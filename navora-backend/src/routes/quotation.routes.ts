import { Router } from 'express';
import { getQuotations, createQuotation, updateQuotation, selectWinningQuotation } from '../controllers/quotation.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getQuotations);
router.post('/', requireRole(['SHIPBROKER']), createQuotation);
router.patch('/:id', requireRole(['CHARTERING_MANAGER', 'CHARTERING_OFFICER']), updateQuotation);
router.post('/:id/select', requireRole(['CHARTERING_MANAGER', 'CHARTERING_OFFICER']), selectWinningQuotation);

export default router;
