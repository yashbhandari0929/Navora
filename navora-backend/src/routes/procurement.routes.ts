import { Router } from 'express';
import { 
  getProcurementRequests, 
  getProcurementRequestById, 
  createProcurementRequest, 
  updateProcurementRequest 
} from '../controllers/procurement.controller';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// Get all procurement requests
router.get('/', getProcurementRequests);

// Get a specific procurement request
router.get('/:id', getProcurementRequestById);

// Create a new procurement request (Only Procurement Head)
router.post('/', requireRole(['PROCUREMENT_HEAD']), createProcurementRequest);

// Update a procurement request
router.patch('/:id', updateProcurementRequest);

export default router;
