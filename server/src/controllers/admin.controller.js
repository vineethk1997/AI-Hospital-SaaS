import Appointment from '../models/appointment.model.js';
import SymptomIntake from '../models/symptomIntake.model.js';
import User from '../models/user.model.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const [patients, intakes, appointments] = await Promise.all([
      User.countDocuments({ tenantId: req.tenantId, role: 'patient' }),
      SymptomIntake.countDocuments({ tenantId: req.tenantId }),
      Appointment.countDocuments({ tenantId: req.tenantId })
    ]);

    res.json({
      summary: {
        patients,
        intakes,
        appointments
      }
    });
  } catch (error) {
    next(error);
  }
};
