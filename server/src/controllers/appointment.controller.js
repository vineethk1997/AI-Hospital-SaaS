import Appointment from '../models/appointment.model.js';
import { createWhatsAppPreview } from '../services/whatsapp.service.js';

export const createAppointment = async (req, res, next) => {
  try {
    const { symptomIntakeId, patientSymptoms, patientDetails, department, doctor, slot, severity, emergencyFlag, payment, notes } =
      req.body;

    if (!patientSymptoms?.trim() || !department || !doctor?.id || !doctor?.name || !slot?.startsAt) {
      return res.status(400).json({ message: 'Symptoms, department, doctor, and slot are required' });
    }

    if (!patientDetails?.fullName?.trim() || !patientDetails?.phone?.trim()) {
      return res.status(400).json({ message: 'Patient name and phone number are required' });
    }

    const appointment = await Appointment.create({
      tenantId: req.tenantId || req.user?.tenantId || null,
      patientId: req.user?._id || null,
      symptomIntakeId,
      patientSymptoms,
      patientDetails: {
        fullName: patientDetails.fullName,
        age: patientDetails.age || undefined,
        gender: patientDetails.gender || '',
        phone: patientDetails.phone,
        email: patientDetails.email || ''
      },
      department,
      doctor,
      slot,
      severity,
      emergencyFlag: Boolean(emergencyFlag),
      payment: payment || { status: 'paid' },
      scheduledAt: slot.startsAt,
      notes
    });
    const whatsappPreview = createWhatsAppPreview(appointment);

    appointment.notification = {
      channel: whatsappPreview.channel,
      status: whatsappPreview.status,
      message: whatsappPreview.message
    };
    await appointment.save();

    res.status(201).json({ appointment, whatsappPreview });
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
