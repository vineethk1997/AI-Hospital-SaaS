import { Router } from 'express';
import { getDashboardSummary } from '../controllers/admin.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));
router.get('/dashboard', getDashboardSummary);

export default router;
