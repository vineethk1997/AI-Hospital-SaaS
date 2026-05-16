export const buildAppointmentWhatsAppMessage = (appointment) => {
  const lines = [
    'AI Hospital Appointment Confirmed',
    '',
    `Patient: ${appointment.patientDetails.fullName}`,
    `Doctor: ${appointment.doctor.name}`,
    `Department: ${appointment.department}`,
    `Slot: ${appointment.slot.label}`,
    `Severity: ${appointment.severity}`,
    '',
    'Please arrive 10 minutes before your scheduled slot.'
  ];

  if (appointment.emergencyFlag) {
    lines.splice(7, 0, 'Emergency flag: Yes');
  }

  return lines.join('\n');
};

export const createWhatsAppPreview = (appointment) => ({
  channel: 'whatsapp',
  status: 'simulated',
  to: appointment.patientDetails.phone,
  message: buildAppointmentWhatsAppMessage(appointment)
});
