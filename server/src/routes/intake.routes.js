import { Router } from 'express';
import { createIntake, listIntakes } from '../controllers/intake.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

// Public route for MVP AI symptom analysis
router.post('/', createIntake);

// Protected admin route
router.get('/', requireAuth, requireRole('admin', 'doctor'), listIntakes);

export default router;