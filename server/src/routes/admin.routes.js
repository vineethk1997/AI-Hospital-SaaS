import { Router } from 'express';
import { getDashboardAnalytics, getDashboardSummary } from '../controllers/admin.controller.js';

const router = Router();

router.get('/dashboard', getDashboardSummary);
router.get('/analytics', getDashboardAnalytics);

export default router;
