import { Router } from 'express';
import { createDoctor, deleteDoctor, listDoctors, updateDoctor } from '../controllers/doctor.controller.js';

const router = Router();

router.get('/', listDoctors);
router.post('/', createDoctor);
router.put('/:id', updateDoctor);
router.delete('/:id', deleteDoctor);

export default router;
