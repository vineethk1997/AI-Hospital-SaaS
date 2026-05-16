import { Router } from 'express';
import { createAppointment, listAppointments } from '../controllers/appointment.controller.js';

const router = Router();

router.post('/', createAppointment);
router.get('/', listAppointments);

export default router;
