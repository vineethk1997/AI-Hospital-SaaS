import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import appointmentRoutes from './appointment.routes.js';
import authRoutes from './auth.routes.js';
import doctorRoutes from './doctor.routes.js';
import intakeRoutes from './intake.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/intakes', intakeRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/doctors', doctorRoutes);
router.use('/admin', adminRoutes);

export default router;
