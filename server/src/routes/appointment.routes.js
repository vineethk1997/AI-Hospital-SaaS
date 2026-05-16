import { Router } from 'express';
import { createAppointment, listAppointments } from '../controllers/appointment.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/', createAppointment);
router.get('/', requireAuth, listAppointments);

export default router;
