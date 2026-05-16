import Doctor from '../models/doctor.model.js';
import { getDefaultDoctors } from '../services/mockDoctor.service.js';

const formatDoctor = (doctor) => ({
  id: doctor.doctorId,
  name: doctor.name,
  specialty: doctor.specialty,
  department: doctor.department,
  experience: doctor.experience,
  slots: doctor.slots
});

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

export const listDoctors = async (req, res, next) => {
  try {
    await seedDoctorsIfEmpty();

    const query = req.query.department ? { department: req.query.department } : {};
    const doctors = await Doctor.find(query).sort({ department: 1, name: 1 });

    res.json({ doctors: doctors.map(formatDoctor) });
  } catch (error) {
    next(error);
  }
};

export const createDoctor = async (req, res, next) => {
  try {
    const { name, specialty, department, experience, slots = [] } = req.body;

    if (!name || !specialty || !department || !experience) {
      return res.status(400).json({ message: 'Name, specialty, department, and experience are required' });
    }

    const doctor = await Doctor.create({
      doctorId: `doc-${Date.now()}`,
      name,
      specialty,
      department,
      experience,
      slots
    });

    res.status(201).json({ doctor: formatDoctor(doctor) });
  } catch (error) {
    next(error);
  }
};

export const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOneAndUpdate({ doctorId: req.params.id }, req.body, {
      new: true,
      runValidators: true
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({ doctor: formatDoctor(doctor) });
  } catch (error) {
    next(error);
  }
};

export const deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOneAndDelete({ doctorId: req.params.id });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({ message: 'Doctor deleted' });
  } catch (error) {
    next(error);
  }
};
