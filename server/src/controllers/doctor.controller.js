import { getDoctorsByDepartment } from '../services/mockDoctor.service.js';

export const listDoctors = (req, res) => {
  const department = req.query.department || 'General Medicine';
  const doctors = getDoctorsByDepartment(department);

  res.json({ doctors });
};
