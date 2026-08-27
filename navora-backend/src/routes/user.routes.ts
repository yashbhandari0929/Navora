import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { getAllUsers } from '../controllers/user.controller';

const router = Router();

router.use(authenticate);
router.get('/', getAllUsers);

export default router;
