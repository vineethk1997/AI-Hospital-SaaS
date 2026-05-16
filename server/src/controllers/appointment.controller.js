import Appointment from '../models/appointment.model.js';

export const createAppointment = async (req, res, next) => {
  try {
    const { symptomIntakeId, patientSymptoms, department, doctor, slot, severity, emergencyFlag, notes } = req.body;

    if (!patientSymptoms?.trim() || !department || !doctor?.id || !doctor?.name || !slot?.startsAt) {
      return res.status(400).json({ message: 'Symptoms, department, doctor, and slot are required' });
    }

    const appointment = await Appointment.create({
      tenantId: req.tenantId || req.user?.tenantId || null,
      patientId: req.user?._id || null,
      symptomIntakeId,
      patientSymptoms,
      department,
      doctor,
      slot,
      severity,
      emergencyFlag: Boolean(emergencyFlag),
      scheduledAt: slot.startsAt,
      notes
    });

    res.status(201).json({ appointment });
  } catch (error) {
    next(error);
  }
};

export const listAppointments = async (req, res, next) => {
  try {
    const query = req.tenantId ? { tenantId: req.tenantId } : {};
    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email')
      .sort({ scheduledAt: 1 });

    res.json({ appointments });
  } catch (error) {
    next(error);
  }
};
