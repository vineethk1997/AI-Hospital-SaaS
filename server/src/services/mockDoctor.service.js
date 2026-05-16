const doctorsByDepartment = {
  Cardiology: [
    { id: 'card-1', name: 'Dr. Aisha Mehta', specialty: 'Cardiologist', experience: '12 yrs' },
    { id: 'card-2', name: 'Dr. Rohan Iyer', specialty: 'Interventional Cardiologist', experience: '9 yrs' }
  ],
  'General Medicine': [
    { id: 'gen-1', name: 'Dr. Neha Kapoor', specialty: 'General Physician', experience: '10 yrs' },
    { id: 'gen-2', name: 'Dr. Arjun Rao', specialty: 'Internal Medicine', experience: '8 yrs' }
  ],
  Neurology: [
    { id: 'neuro-1', name: 'Dr. Meera Shah', specialty: 'Neurologist', experience: '11 yrs' },
    { id: 'neuro-2', name: 'Dr. Kabir Menon', specialty: 'Headache Specialist', experience: '7 yrs' }
  ],
  Gastroenterology: [
    { id: 'gastro-1', name: 'Dr. Sana Qureshi', specialty: 'Gastroenterologist', experience: '13 yrs' },
    { id: 'gastro-2', name: 'Dr. Dev Nair', specialty: 'Digestive Health Specialist', experience: '6 yrs' }
  ],
  Pulmonology: [
    { id: 'pulmo-1', name: 'Dr. Priya Raman', specialty: 'Pulmonologist', experience: '10 yrs' },
    { id: 'pulmo-2', name: 'Dr. Vikram Sethi', specialty: 'Respiratory Medicine', experience: '8 yrs' }
  ],
  Dermatology: [
    { id: 'derm-1', name: 'Dr. Tara Joshi', specialty: 'Dermatologist', experience: '9 yrs' }
  ],
  Orthopedics: [
    { id: 'ortho-1', name: 'Dr. Karan Malhotra', specialty: 'Orthopedic Surgeon', experience: '12 yrs' }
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

const buildSlots = (doctorId) => {
  const now = new Date();
  const hours = [10, 12, 16];

  return hours.map((hour, index) => {
    const startsAt = new Date(now);
    startsAt.setDate(now.getDate() + index + 1);
    startsAt.setHours(hour, 0, 0, 0);

    return {
      id: `${doctorId}-slot-${index + 1}`,
      label: formatSlotLabel(startsAt),
      startsAt: startsAt.toISOString()
    };
  });
};

export const getDoctorsByDepartment = (department = 'General Medicine') => {
  const doctors = doctorsByDepartment[department] || doctorsByDepartment['General Medicine'];

  return doctors.map((doctor) => ({
    ...doctor,
    department,
    slots: buildSlots(doctor.id)
  }));
};
