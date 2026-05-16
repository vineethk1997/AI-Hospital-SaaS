import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', index: true, default: null },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    symptomIntakeId: { type: mongoose.Schema.Types.ObjectId, ref: 'SymptomIntake' },
    patientSymptoms: { type: String, required: true },
    department: { type: String, required: true },
    doctor: {
      id: { type: String, required: true },
      name: { type: String, required: true },
      specialty: { type: String, required: true }
    },
    slot: {
      id: { type: String, required: true },
      label: { type: String, required: true },
      startsAt: { type: Date, required: true }
    },
    severity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    emergencyFlag: { type: Boolean, default: false },
    scheduledAt: { type: Date, required: true },
    notes: { type: String },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

export default mongoose.model('Appointment', appointmentSchema);
