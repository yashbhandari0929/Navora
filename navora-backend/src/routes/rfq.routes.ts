import { Router } from 'express';
import { getRFQs, getRFQById, createRFQ, updateRFQ } from '../controllers/rfq.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getRFQs);
router.get('/:id', getRFQById);
router.post('/', requireRole(['PROCUREMENT_HEAD', 'CHARTERING_OFFICER']), createRFQ);
router.patch('/:id', requireRole(['CHARTERING_OFFICER']), updateRFQ);

export default router;
