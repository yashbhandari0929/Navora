import { Router } from 'express';
import { getFreightForecast, getVesselCompatibility } from '../controllers/ml.controller';

const router = Router();

router.post('/freight-rate', getFreightForecast);
router.post('/compatibility', getVesselCompatibility);

export default router;
