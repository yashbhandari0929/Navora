import { Router } from 'express';
import { getAuditLogs, getAuditLogsByEntity } from '../controllers/audit.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getAuditLogs);
router.get('/:entityType/:entityId', getAuditLogsByEntity);

export default router;
