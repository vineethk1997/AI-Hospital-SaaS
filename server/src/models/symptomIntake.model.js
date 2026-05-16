import mongoose from 'mongoose';

const symptomIntakeSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', index: true, default: null },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    symptoms: { type: String, required: true },
    duration: { type: String },
    severity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    recommendedDepartment: { type: String },
    emergencyFlag: { type: Boolean, default: false },
    recommendation: { type: String },
    aiSummary: { type: String },
    status: {
      type: String,
      enum: ['submitted', 'reviewed', 'booked'],
      default: 'submitted'
    }
  },
  { timestamps: true }
);

export default mongoose.model('SymptomIntake', symptomIntakeSchema);
