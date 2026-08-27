import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { getAllVessels } from '../controllers/vessel.controller';

const router = Router();

router.use(authenticate);
router.get('/', getAllVessels);

export default router;
