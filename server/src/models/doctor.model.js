import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    startsAt: { type: Date, required: true }
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    doctorId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    specialty: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true, index: true },
    experience: { type: String, required: true, trim: true },
    slots: { type: [slotSchema], default: [] }
  },
  { timestamps: true }
);

export default mongoose.model('Doctor', doctorSchema);
