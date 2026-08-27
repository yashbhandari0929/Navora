import { Router } from 'express';
import { getNegotiations, addNegotiationMessage, updateNegotiationStatus, startNegotiation, deleteNegotiation } from '../controllers/negotiation.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getNegotiations);
router.post('/', requireRole(['CHARTERING_MANAGER', 'CHARTERING_OFFICER']), startNegotiation);
router.post('/:id/messages', addNegotiationMessage);
router.patch('/:id/status', requireRole(['CHARTERING_MANAGER', 'CHARTERING_OFFICER', 'SHIPBROKER']), updateNegotiationStatus);
router.delete('/:id', requireRole(['CHARTERING_MANAGER', 'CHARTERING_OFFICER', 'SHIPBROKER']), deleteNegotiation);

export default router;
