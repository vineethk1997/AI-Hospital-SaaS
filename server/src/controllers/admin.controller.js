import Appointment from '../models/appointment.model.js';
import Doctor from '../models/doctor.model.js';
import SymptomIntake from '../models/symptomIntake.model.js';
import User from '../models/user.model.js';
import { getDefaultDoctors } from '../services/mockDoctor.service.js';

const seedDoctorsIfEmpty = async () => {
  const count = await Doctor.countDocuments();

  if (count > 0) {
    return;
  }

  await Doctor.insertMany(
    getDefaultDoctors().map((doctor) => ({
      doctorId: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty,
      department: doctor.department,
      experience: doctor.experience,
      slots: doctor.slots
    }))
  );
};

export const getDashboardSummary = async (req, res, next) => {
  try {
    await seedDoctorsIfEmpty();

    const query = req.tenantId ? { tenantId: req.tenantId } : {};
    const [patients, intakes, appointments, emergencyAppointments, totalDoctors, departments] = await Promise.all([
      User.countDocuments({ tenantId: req.tenantId, role: 'patient' }),
      SymptomIntake.countDocuments(query),
      Appointment.countDocuments(query),
      Appointment.countDocuments({ ...query, emergencyFlag: true }),
      Doctor.countDocuments(),
      Doctor.distinct('department')
    ]);

    res.json({
      summary: {
        patients,
        intakes,
        appointments,
        emergencyAppointments,
        totalDoctors,
        totalDepartments: departments.length
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardAnalytics = async (req, res, next) => {
  try {
    await seedDoctorsIfEmpty();

    const query = req.tenantId ? { tenantId: req.tenantId } : {};
    const [appointments, doctors, departments] = await Promise.all([
      Appointment.find(query).sort({ scheduledAt: 1 }),
      Doctor.find().sort({ department: 1, name: 1 }),
      Doctor.distinct('department')
    ]);

    const emergencyAppointments = appointments.filter((appointment) => appointment.emergencyFlag);

    res.json({
      metrics: {
        totalAppointments: appointments.length,
        emergencyAppointments: emergencyAppointments.length,
        totalDoctors: doctors.length,
        totalDepartments: departments.length
      },
      appointments,
      emergencyAppointments
    });
  } catch (error) {
    next(error);
  }
};
