import { Router } from 'express';
import { getTenders, createTender, updateTenderStatus } from '../controllers/tender.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getTenders);
router.post('/', requireRole(['CHARTERING_MANAGER', 'CHARTERING_OFFICER']), createTender);
router.patch('/:id/status', requireRole(['TENDER_COMMITTEE']), updateTenderStatus);

export default router;
