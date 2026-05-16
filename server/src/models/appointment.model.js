import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', index: true, default: null },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    symptomIntakeId: { type: mongoose.Schema.Types.ObjectId, ref: 'SymptomIntake' },
    patientSymptoms: { type: String, required: true },
    patientDetails: {
      fullName: { type: String, required: true, trim: true },
      age: { type: Number, min: 0 },
      gender: { type: String, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, trim: true, lowercase: true }
    },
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
    payment: {
      amount: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
      provider: { type: String, default: 'mock' },
      status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
      paidAt: { type: Date }
    },
    notification: {
      channel: { type: String, default: 'whatsapp' },
      status: { type: String, default: 'simulated' },
      message: { type: String }
    },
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
