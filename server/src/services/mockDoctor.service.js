const doctorsByDepartment = {
  Cardiology: [
    { id: 'card-1', name: 'Dr. Aisha Mehta', specialty: 'Cardiologist', experience: '12 yrs' },
    { id: 'card-2', name: 'Dr. Rohan Iyer', specialty: 'Interventional Cardiologist', experience: '9 yrs' },
    { id: 'card-3', name: 'Dr. Kavita Rao', specialty: 'Heart Failure Specialist', experience: '15 yrs' },
    { id: 'card-4', name: 'Dr. Sameer Kulkarni', specialty: 'Preventive Cardiology', experience: '7 yrs' }
  ],
  'General Medicine': [
    { id: 'gen-1', name: 'Dr. Neha Kapoor', specialty: 'General Physician', experience: '10 yrs' },
    { id: 'gen-2', name: 'Dr. Arjun Rao', specialty: 'Internal Medicine', experience: '8 yrs' },
    { id: 'gen-3', name: 'Dr. Farah Khan', specialty: 'Family Medicine', experience: '13 yrs' },
    { id: 'gen-4', name: 'Dr. Nitin Bansal', specialty: 'Diabetes and Fever Clinic', experience: '11 yrs' }
  ],
  Neurology: [
    { id: 'neuro-1', name: 'Dr. Meera Shah', specialty: 'Neurologist', experience: '11 yrs' },
    { id: 'neuro-2', name: 'Dr. Kabir Menon', specialty: 'Headache Specialist', experience: '7 yrs' },
    { id: 'neuro-3', name: 'Dr. Tanvi Deshpande', specialty: 'Stroke Specialist', experience: '14 yrs' }
  ],
  Pulmonology: [
    { id: 'pulmo-1', name: 'Dr. Priya Raman', specialty: 'Pulmonologist', experience: '10 yrs' },
    { id: 'pulmo-2', name: 'Dr. Vikram Sethi', specialty: 'Respiratory Medicine', experience: '8 yrs' },
    { id: 'pulmo-3', name: 'Dr. Iqbal Ansari', specialty: 'Asthma and COPD Specialist', experience: '16 yrs' }
  ],
  Dermatology: [
    { id: 'derm-1', name: 'Dr. Tara Joshi', specialty: 'Dermatologist', experience: '9 yrs' },
    { id: 'derm-2', name: 'Dr. Rhea Nambiar', specialty: 'Clinical Dermatology', experience: '6 yrs' },
    { id: 'derm-3', name: 'Dr. Manav Suri', specialty: 'Allergy and Skin Infections', experience: '10 yrs' }
  ],
  Orthopedics: [
    { id: 'ortho-1', name: 'Dr. Karan Malhotra', specialty: 'Orthopedic Surgeon', experience: '12 yrs' },
    { id: 'ortho-2', name: 'Dr. Ananya Bose', specialty: 'Sports Injury Specialist', experience: '8 yrs' },
    { id: 'ortho-3', name: 'Dr. Mohit Sharma', specialty: 'Joint Replacement Specialist', experience: '17 yrs' }
  ],
  Pediatrics: [
    { id: 'ped-1', name: 'Dr. Leena Mathew', specialty: 'Pediatrician', experience: '14 yrs' },
    { id: 'ped-2', name: 'Dr. Aditya Sen', specialty: 'Pediatric Pulmonology', experience: '9 yrs' },
    { id: 'ped-3', name: 'Dr. Nisha Verma', specialty: 'Child Fever and Vaccination', experience: '7 yrs' }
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

export const getDefaultDoctors = () =>
  Object.keys(doctorsByDepartment).flatMap((department) => getDoctorsByDepartment(department));
