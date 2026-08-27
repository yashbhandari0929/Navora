import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import { getBrokerQuotations, getBrokerContracts, getBrokerNegotiations, getAllBrokers } from '../controllers/broker.controller';

const router = Router();

router.use(authenticate);
router.get('/all', getAllBrokers);

router.use(requireRole(['SHIPBROKER']));

router.get('/quotations', getBrokerQuotations);
router.get('/contracts', getBrokerContracts);
router.get('/negotiations', getBrokerNegotiations);

export default router;
