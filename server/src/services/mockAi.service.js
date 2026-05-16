const mockRecommendations = [
  {
    keywords: ['chest pain', 'chest tightness', 'heart pain', 'pressure in chest'],
    recommendedDepartment: 'Cardiology',
    severity: 'high',
    emergencyFlag: true,
    recommendation:
      'Chest pain can be urgent. Please seek emergency medical care now, especially if there is sweating, breathlessness, nausea, or pain spreading to the arm, jaw, or back.'
  },
  {
    keywords: ['fever', 'temperature', 'chills', 'body ache'],
    recommendedDepartment: 'General Medicine',
    severity: 'medium',
    emergencyFlag: false,
    recommendation:
      'Book a general medicine consultation. Stay hydrated, monitor temperature, and seek urgent care if fever is very high, persistent, or accompanied by confusion, breathing trouble, or severe weakness.'
  },
  {
    keywords: ['headache', 'migraine', 'head pain', 'pressure in head'],
    recommendedDepartment: 'Neurology',
    severity: 'medium',
    emergencyFlag: false,
    recommendation:
      'Schedule a neurology or general medicine review if the headache is persistent or recurring. Seek urgent care for sudden severe headache, vision changes, weakness, fainting, or confusion.'
  },
  {
    keywords: ['stomach pain', 'abdominal pain', 'belly pain', 'vomiting', 'diarrhea'],
    recommendedDepartment: 'Gastroenterology',
    severity: 'medium',
    emergencyFlag: false,
    recommendation:
      'Book a gastroenterology or general medicine appointment. Seek urgent care if pain is severe, worsening, associated with blood in vomit or stool, fainting, or persistent vomiting.'
  },
  {
    keywords: ['breathing', 'breathless', 'shortness of breath', 'wheezing', 'asthma'],
    recommendedDepartment: 'Pulmonology',
    severity: 'high',
    emergencyFlag: true,
    recommendation:
      'Breathing difficulty may need urgent attention. Please seek emergency care now if symptoms are severe, worsening, or associated with chest pain, blue lips, confusion, or inability to speak full sentences.'
  }
];

const defaultRecommendation = {
  recommendedDepartment: 'General Medicine',
  severity: 'low',
  emergencyFlag: false,
  recommendation:
    'Book a general medicine consultation for an initial evaluation. If symptoms worsen suddenly or feel severe, seek urgent medical care.'
};

export const getMockSymptomAnalysis = ({ symptoms }) => {
  const normalizedSymptoms = symptoms.toLowerCase();
  const match = mockRecommendations.find(({ keywords }) =>
    keywords.some((keyword) => normalizedSymptoms.includes(keyword))
  );

  return match
    ? {
        recommendedDepartment: match.recommendedDepartment,
        severity: match.severity,
        emergencyFlag: match.emergencyFlag,
        recommendation: match.recommendation
      }
    : defaultRecommendation;
};
