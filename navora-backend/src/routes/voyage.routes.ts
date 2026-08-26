import { Router } from 'express';
import { getVoyages, createVoyage, updateVoyageStatus } from '../controllers/voyage.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getVoyages);
router.post('/', requireRole(['TENDER_COMMITTEE', 'PORT_OPERATIONS']), createVoyage);
router.patch('/:id/status', requireRole(['PORT_OPERATIONS']), updateVoyageStatus);

export default router;
