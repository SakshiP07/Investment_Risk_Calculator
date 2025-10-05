import { Router } from 'express';
import { handleCalculate, handleHistory } from '../controllers/RiskController.js';

const router = Router();

router.post('/calculate', handleCalculate);
router.get('/history/:userId', handleHistory);

export default router;
