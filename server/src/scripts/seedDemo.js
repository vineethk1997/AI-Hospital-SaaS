import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Appointment from '../models/appointment.model.js';
import Doctor from '../models/doctor.model.js';
import { getDefaultDoctors } from '../services/mockDoctor.service.js';
import { buildAppointmentWhatsAppMessage } from '../services/whatsapp.service.js';

const symptomTemplates = {
  Cardiology: [
    ['Chest pain with sweating and discomfort in left arm', 'high', true],
    ['Palpitations and mild chest tightness after walking', 'medium', false],
    ['High blood pressure with dizziness', 'medium', false]
  ],
  Neurology: [
    ['Severe headache with blurred vision', 'high', true],
    ['Recurring migraine and light sensitivity', 'medium', false],
    ['Dizziness and numbness in right hand', 'medium', false]
  ],
  Orthopedics: [
    ['Knee pain after sports injury', 'medium', false],
    ['Lower back pain for two weeks', 'low', false],
    ['Possible wrist fracture after fall', 'high', true]
  ],
  Pulmonology: [
    ['Shortness of breath and wheezing', 'high', true],
    ['Persistent cough with chest congestion', 'medium', false],
    ['Asthma flare-up during night', 'high', true]
  ],
  Pediatrics: [
    ['Child with fever and cough for two days', 'medium', false],
    ['Infant vomiting repeatedly with poor feeding', 'high', true],
    ['Routine vaccination and mild cold', 'low', false]
  ],
  Dermatology: [
    ['Skin rash and itching on arms', 'low', false],
    ['Painful infected boil with redness', 'medium', false],
    ['Acne flare-up and skin irritation', 'low', false]
  ],
  'General Medicine': [
    ['Fever with body ache and fatigue', 'medium', false],
    ['Stomach pain with nausea', 'medium', false],
    ['General weakness and loss of appetite', 'low', false]
  ]
};

const formatSlotLabel = (date) =>
  new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);

const buildAppointmentDate = (index) => {
  const date = new Date();
  date.setDate(date.getDate() - 21 + (index % 28));
  date.setHours([9, 10, 11, 14, 16, 18][index % 6], index % 2 === 0 ? 0 : 30, 0, 0);
  return date;
};

const patientNames = [
  'Aarav Sharma',
  'Meera Iyer',
  'Kabir Khan',
  'Anika Rao',
  'Rohan Patel',
  'Priya Menon',
  'Dev Nair',
  'Sana Qureshi',
  'Ishaan Verma',
  'Tara Joshi'
];

const buildAppointments = (doctors) =>
  Array.from({ length: 64 }, (_, index) => {
    const doctor = doctors[index % doctors.length];
    const templates = symptomTemplates[doctor.department] || symptomTemplates['General Medicine'];
    const [patientSymptoms, severity, emergencyFlag] = templates[index % templates.length];
    const startsAt = buildAppointmentDate(index);

    const appointment = {
      tenantId: null,
      patientId: null,
      patientSymptoms,
      patientDetails: {
        fullName: patientNames[index % patientNames.length],
        age: 18 + (index % 58),
        gender: ['female', 'male', 'other'][index % 3],
        phone: `+91 98${String(70000000 + index * 1379).slice(0, 8)}`,
        email: index % 4 === 0 ? `patient${index + 1}@example.com` : ''
      },
      department: doctor.department,
      doctor: {
        id: doctor.id,
        name: doctor.name,
        specialty: doctor.specialty
      },
      slot: {
        id: `${doctor.id}-demo-${index + 1}`,
        label: formatSlotLabel(startsAt),
        startsAt
      },
      severity,
      emergencyFlag,
      scheduledAt: startsAt,
      status: index % 7 === 0 ? 'completed' : 'confirmed',
      notes: 'Demo appointment generated for MVP analytics.'
    };

    appointment.notification = {
      channel: 'whatsapp',
      status: 'simulated',
      message: buildAppointmentWhatsAppMessage(appointment)
    };

    return appointment;
  });

const runSeed = async () => {
  await connectDB();

  const doctors = getDefaultDoctors();
  await Promise.all([Doctor.deleteMany({}), Appointment.deleteMany({})]);

  await Doctor.insertMany(
    doctors.map((doctor) => ({
      doctorId: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty,
      department: doctor.department,
      experience: doctor.experience,
      slots: doctor.slots
    }))
  );

  await Appointment.insertMany(buildAppointments(doctors));

  console.log(`Seeded ${doctors.length} doctors and 64 appointments.`);
};

runSeed()
  .catch((error) => {
    console.error('Demo seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
