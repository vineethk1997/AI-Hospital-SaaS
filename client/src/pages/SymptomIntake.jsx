import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Stethoscope
} from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import { createAppointment } from '../services/appointment.service.js';
import { listDoctors } from '../services/doctor.service.js';
import { createIntake } from '../services/intake.service.js';
import { buildPaymentPayload, simulateMockPayment } from '../services/payment.service.js';

const severityStyles = {
  low: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  high: 'bg-red-50 text-red-700 ring-red-200'
};

function Spinner({ label }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Loader2 size={16} className="animate-spin" />
      {label}
    </span>
  );
}

const languageOptions = [
  { label: 'English', value: 'en-IN' },
  { label: 'Hindi', value: 'hi-IN' }
];

const getSpeechRecognition = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

const emptyPatientDetails = {
  fullName: '',
  age: '',
  gender: '',
  phone: '',
  email: ''
};

const consultationFees = {
  Cardiology: 1200,
  Neurology: 1300,
  Orthopedics: 1000,
  Pulmonology: 1100,
  Pediatrics: 800,
  Dermatology: 900,
  'General Medicine': 600
};

export default function SymptomIntake() {
  const recognitionRef = useRef(null);
  const baseTranscriptRef = useRef('');
  const [symptomsText, setSymptomsText] = useState('');
  const [voiceLanguage, setVoiceLanguage] = useState('en-IN');
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [intake, setIntake] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [patientDetails, setPatientDetails] = useState(emptyPatientDetails);
  const [confirmation, setConfirmation] = useState(null);
  const [whatsappPreview, setWhatsappPreview] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    recognitionRef.current?.stop();
    setIsListening(false);
    setError('');
    setVoiceMessage('');
    setConfirmation(null);
    setSelectedDoctor(null);
    setSelectedSlot(null);
    setPatientDetails(emptyPatientDetails);
    setPaymentSuccess(false);
    setPaymentFailed(false);
    setWhatsappPreview(null);

    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form);

    payload.symptoms = symptomsText.trim();

    if (!payload.symptoms) {
      setError('Please describe the symptoms before analysis.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await createIntake(payload);
      const doctorResponse = await listDoctors(response.analysis.recommendedDepartment);

      setIntake(response.intake);
      setAnalysis(response.analysis);
      setDoctors(doctorResponse.doctors);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to analyze symptoms. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleListening = () => {
    const SpeechRecognition = getSpeechRecognition();

    if (!SpeechRecognition) {
      setVoiceMessage('Voice input is not supported in this browser. Please type symptoms manually.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = voiceLanguage;
    recognition.interimResults = true;
    recognition.continuous = true;
    baseTranscriptRef.current = symptomsText.trim();

    recognition.onstart = () => {
      setVoiceMessage(voiceLanguage === 'hi-IN' ? 'सुन रहा है... अपनी समस्या बताएं।' : 'Listening... describe your symptoms.');
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim();
      const nextSymptoms = [baseTranscriptRef.current, transcript].filter(Boolean).join(' ');
      setSymptomsText(nextSymptoms);
    };

    recognition.onerror = () => {
      setVoiceMessage('Voice input stopped. Please try again or type symptoms manually.');
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setVoiceMessage((current) => (current.includes('not supported') ? current : 'Voice input captured. You can edit before analysis.'));
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const consultationFee = analysis ? consultationFees[analysis.recommendedDepartment] || 700 : 0;
  const canPay = selectedDoctor && selectedSlot && patientDetails.fullName.trim() && patientDetails.phone.trim();

  const handleMockPayment = async ({ shouldFail = false } = {}) => {
    if (!intake || !analysis || !selectedDoctor || !selectedSlot) {
      setError('Select a doctor and slot to continue.');
      return;
    }

    if (!patientDetails.fullName.trim() || !patientDetails.phone.trim()) {
      setError('Patient name and phone number are required.');
      return;
    }

    setError('');
    setPaymentFailed(false);
    setPaymentSuccess(false);
    setIsPaying(true);

    try {
      await simulateMockPayment({ shouldFail });
      setPaymentSuccess(true);
    } catch (paymentError) {
      setPaymentFailed(true);
      setError(paymentError.message);
    } finally {
      setIsPaying(false);
    }
  };

  const handleBookAppointment = async () => {
    if (!paymentSuccess) {
      setError('Complete payment before confirming the appointment.');
      return;
    }

    setError('');
    setIsBooking(true);

    try {
      const response = await createAppointment({
        symptomIntakeId: intake._id,
        patientSymptoms: intake.symptoms,
        department: analysis.recommendedDepartment,
        doctor: {
          id: selectedDoctor.id,
          name: selectedDoctor.name,
          specialty: selectedDoctor.specialty
        },
        slot: selectedSlot,
        patientDetails: {
          ...patientDetails,
          age: patientDetails.age ? Number(patientDetails.age) : undefined
        },
        payment: buildPaymentPayload({ amount: consultationFee }),
        severity: analysis.severity,
        emergencyFlag: analysis.emergencyFlag
      });

      setConfirmation(response.appointment);
      setWhatsappPreview(response.whatsappPreview);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to book appointment. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  const handlePatientDetailsChange = (event) => {
    setPaymentSuccess(false);
    setPaymentFailed(false);
    setPatientDetails((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  if (confirmation) {
    return (
      <section className="mx-auto max-w-3xl rounded-lg border border-emerald-200 bg-white p-5 shadow-sm transition-all duration-300 sm:p-7">
        <div className="flex items-center gap-3 rounded-md bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <span className="flex h-9 w-9 animate-[pulse_1.6s_ease-in-out_2] items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 size={22} />
          </span>
          Appointment confirmed
        </div>
        <div className="mt-6">
          <p className="text-sm font-medium text-cyan-700">Booking complete</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-3xl">Your appointment is booked</h2>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4 transition-shadow hover:shadow-sm">
            <p className="text-sm text-slate-500">Patient</p>
            <p className="mt-1 font-semibold text-slate-950">{confirmation.patientDetails.fullName}</p>
            <p className="text-sm text-slate-600">{confirmation.patientDetails.phone}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4 transition-shadow hover:shadow-sm">
            <p className="text-sm text-slate-500">Doctor</p>
            <p className="mt-1 font-semibold text-slate-950">{confirmation.doctor.name}</p>
            <p className="text-sm text-slate-600">{confirmation.doctor.specialty}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4 transition-shadow hover:shadow-sm">
            <p className="text-sm text-slate-500">Slot</p>
            <p className="mt-1 font-semibold text-slate-950">{confirmation.slot.label}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4 transition-shadow hover:shadow-sm">
            <p className="text-sm text-slate-500">Department</p>
            <p className="mt-1 font-semibold text-slate-950">{confirmation.department}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4 transition-shadow hover:shadow-sm">
            <p className="text-sm text-slate-500">Severity</p>
            <span
              className={`mt-2 inline-flex rounded-md px-2 py-1 text-sm font-semibold capitalize ring-1 ${
                severityStyles[confirmation.severity] || severityStyles.medium
              }`}
            >
              {confirmation.severity}
            </span>
          </div>
          <div className="rounded-lg border border-slate-200 p-4 transition-shadow hover:shadow-sm">
            <p className="text-sm text-slate-500">Payment</p>
            <p className="mt-1 font-semibold text-slate-950">₹{confirmation.payment?.amount || consultationFee}</p>
            <p className="text-sm capitalize text-emerald-700">{confirmation.payment?.status || 'paid'}</p>
          </div>
        </div>
        <div className="mt-6 rounded-lg border border-emerald-200 bg-[#e7f8ef] p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25d366] text-white">
                <MessageCircle size={19} />
              </span>
              <div>
                <p className="font-semibold text-slate-950">WhatsApp confirmation sent</p>
                <p className="text-sm text-slate-600">Simulated message preview for {confirmation.patientDetails.phone}</p>
              </div>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700">Demo</span>
          </div>

          <div className="mt-4 rounded-lg bg-white p-4 text-sm leading-6 text-slate-800 shadow-sm">
            <pre className="whitespace-pre-wrap font-sans">{whatsappPreview?.message || confirmation.notification?.message}</pre>
          </div>
        </div>
        <Button className="mt-6 inline-flex items-center gap-2" onClick={() => window.location.reload()}>
          <CalendarCheck size={16} />
          Start New Intake
        </Button>
      </section>
    );
  }

  return (
    <section className="space-y-5 sm:space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-cyan-700">Step 1</p>
              <h2 className="text-xl font-semibold text-slate-950 sm:text-2xl">Patient Symptom Intake</h2>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            <div className="rounded-lg border border-cyan-100 bg-cyan-50/60 p-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <label className="block sm:w-48">
                  <span className="mb-1 block text-sm font-medium text-slate-700">Voice Language</span>
                  <select
                    value={voiceLanguage}
                    onChange={(event) => setVoiceLanguage(event.target.value)}
                    disabled={isListening || isSubmitting}
                    className="w-full rounded-md border border-cyan-200 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100 disabled:opacity-60"
                  >
                    {languageOptions.map((language) => (
                      <option key={language.value} value={language.value}>
                        {language.label}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={handleToggleListening}
                  disabled={isSubmitting}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-all sm:w-auto ${
                    isListening
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-slate-950 text-white hover:bg-slate-800'
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                  {isListening ? 'Stop Recording' : 'Start Voice Intake'}
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isListening ? 'animate-pulse bg-red-500 ring-4 ring-red-100' : 'bg-cyan-600'
                  }`}
                />
                <span>{voiceMessage || 'Use voice intake in English or Hindi, then review the text before analysis.'}</span>
              </div>
            </div>

            <Textarea
              label="Symptoms"
              name="symptoms"
              value={symptomsText}
              onChange={(event) => setSymptomsText(event.target.value)}
              placeholder={
                voiceLanguage === 'hi-IN'
                  ? 'अपने लक्षण बताएं, जैसे बुखार, दर्द, सांस लेने में समस्या...'
                  : 'Describe symptoms, pain, and related concerns'
              }
              required
            />
            <Input label="Duration" name="duration" placeholder="3 days" />
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">Severity</span>
              <select name="severity" className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <Button type="submit" disabled={isSubmitting} className="inline-flex w-full items-center justify-center gap-2 sm:w-auto">
              {isSubmitting ? <Spinner label="Analyzing symptoms" /> : <><Stethoscope size={16} /> Analyze Symptoms</>}
            </Button>
            {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p> : null}
          </div>
        </form>

        <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
          <p className="text-sm font-medium text-cyan-700">Step 2</p>
          <h3 className="text-lg font-semibold text-slate-950 sm:text-xl">AI Recommendation</h3>
          {analysis ? (
            <div className="mt-4 space-y-4 text-sm text-slate-700">
              <p className="text-2xl font-semibold text-cyan-700">{analysis.recommendedDepartment}</p>
              {analysis.emergencyFlag ? (
                <div className="flex gap-3 rounded-md border border-red-200 bg-red-50 px-3 py-3 text-red-800">
                  <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                  <p className="font-medium">Emergency attention may be needed. Consider urgent care before routine booking.</p>
                </div>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <span
                  className={`rounded-md px-2 py-1 font-semibold capitalize ring-1 ${
                    severityStyles[analysis.severity] || severityStyles.medium
                  }`}
                >
                  Severity: {analysis.severity}
                </span>
                <span
                  className={`rounded-md px-2 py-1 font-medium ${
                    analysis.emergencyFlag ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {analysis.emergencyFlag ? 'Emergency attention suggested' : 'No emergency flag'}
                </span>
              </div>
              <p>{analysis.recommendation}</p>
            </div>
          ) : (
            <div className="mt-4 rounded-md bg-slate-50 px-4 py-5 text-sm text-slate-600">
              Submit symptoms to see department, severity, and doctor recommendations.
            </div>
          )}
        </aside>
      </div>

      {analysis ? (
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-cyan-700">Step 3</p>
              <h3 className="text-xl font-semibold text-slate-950 sm:text-2xl">Choose Doctor and Slot</h3>
              <p className="mt-1 text-sm text-slate-600">Pick a recommended specialist, then choose an available appointment time.</p>
            </div>
            <Button
              onClick={handleBookAppointment}
              disabled={!paymentSuccess || isBooking}
              className="inline-flex w-full items-center justify-center gap-2 sm:w-auto"
            >
              {isBooking ? <Spinner label="Confirming appointment" /> : <><CalendarCheck size={16} /> Confirm Appointment</>}
            </Button>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {doctors.map((doctor) => (
              <article
                key={doctor.id}
                className={`rounded-lg border p-4 transition-all duration-200 ${
                  selectedDoctor?.id === doctor.id ? 'border-cyan-700 bg-cyan-50 shadow-sm' : 'border-slate-200 hover:border-cyan-200 hover:shadow-sm'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-950">{doctor.name}</h4>
                    <p className="mt-1 text-sm font-medium text-slate-700">{doctor.specialty}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                      <span className="rounded-md bg-slate-100 px-2 py-1">{doctor.experience} experience</span>
                      <span className="rounded-md bg-cyan-50 px-2 py-1 text-cyan-700">{doctor.department}</span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    disabled={isBooking}
                    className={`w-full sm:w-auto ${
                      selectedDoctor?.id === doctor.id ? 'bg-cyan-700 hover:bg-cyan-800' : 'bg-slate-900 hover:bg-slate-800'
                    }`}
                    onClick={() => {
                      setSelectedDoctor(doctor);
                      setSelectedSlot(null);
                      setPaymentSuccess(false);
                      setPaymentFailed(false);
                    }}
                  >
                    Select
                  </Button>
                </div>

                {selectedDoctor?.id === doctor.id ? (
                  <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    {doctor.slots.map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={isBooking}
                        onClick={() => {
                          setSelectedSlot(slot);
                          setPaymentSuccess(false);
                          setPaymentFailed(false);
                        }}
                        className={`rounded-md border px-3 py-2 text-left text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                          selectedSlot?.id === slot.id
                            ? 'border-cyan-700 bg-cyan-700 text-white shadow-sm'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-300 hover:bg-cyan-50'
                        }`}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>

          {selectedDoctor && selectedSlot ? (
            <div className="mt-6 rounded-lg border border-cyan-100 bg-cyan-50/50 p-4 sm:p-5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-cyan-700">Step 4</p>
                  <h3 className="text-xl font-semibold text-slate-950">Patient Details</h3>
                </div>
                <p className="text-sm text-slate-600">Required before confirmation</p>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Input
                  label="Full Name"
                  name="fullName"
                  value={patientDetails.fullName}
                  onChange={handlePatientDetailsChange}
                  placeholder="Aarav Sharma"
                  required
                />
                <Input
                  label="Phone Number"
                  name="phone"
                  value={patientDetails.phone}
                  onChange={handlePatientDetailsChange}
                  placeholder="+91 98765 43210"
                  required
                />
                <Input
                  label="Age"
                  name="age"
                  type="number"
                  min="0"
                  value={patientDetails.age}
                  onChange={handlePatientDetailsChange}
                  placeholder="34"
                />
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-slate-700">Gender</span>
                  <select
                    name="gender"
                    value={patientDetails.gender}
                    onChange={handlePatientDetailsChange}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
                  >
                    <option value="">Select gender</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </label>
                <div className="md:col-span-2">
                  <Input
                    label="Email (optional)"
                    name="email"
                    type="email"
                    value={patientDetails.email}
                    onChange={handlePatientDetailsChange}
                    placeholder="patient@example.com"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {selectedDoctor && selectedSlot && patientDetails.fullName.trim() && patientDetails.phone.trim() ? (
            <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-cyan-700">Step 5</p>
                  <h3 className="text-xl font-semibold text-slate-950">Payment Summary</h3>
                </div>
                {paymentSuccess ? (
                  <span className="inline-flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                    <CheckCircle2 size={16} />
                    Payment successful
                  </span>
                ) : paymentFailed ? (
                  <span className="inline-flex items-center gap-2 rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                    <AlertTriangle size={16} />
                    Payment failed
                  </span>
                ) : null}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm text-slate-500">Patient</p>
                  <p className="mt-1 font-semibold text-slate-950">{patientDetails.fullName}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm text-slate-500">Doctor</p>
                  <p className="mt-1 font-semibold text-slate-950">{selectedDoctor.name}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm text-slate-500">Department</p>
                  <p className="mt-1 font-semibold text-slate-950">{analysis.recommendedDepartment}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm text-slate-500">Slot</p>
                  <p className="mt-1 font-semibold text-slate-950">{selectedSlot.label}</p>
                </div>
                <div className="rounded-lg border border-cyan-200 bg-cyan-50 p-3">
                  <p className="text-sm text-cyan-700">Consultation Fee</p>
                  <p className="mt-1 text-2xl font-semibold text-cyan-900">₹{consultationFee}</p>
                </div>
              </div>

              {paymentFailed ? (
                <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                  Demo failure selected. Try again with Pay Now to continue.
                </div>
              ) : null}

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-600">Demo payment only. No real charge will be made.</p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => handleMockPayment()}
                    disabled={isPaying || paymentSuccess}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {isPaying ? <Spinner label="Processing payment" /> : <><CreditCard size={16} /> {paymentSuccess ? 'Paid' : 'Pay Now'}</>}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMockPayment({ shouldFail: true })}
                    disabled={isPaying || paymentSuccess}
                    className="inline-flex w-full items-center justify-center rounded-md border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    Simulate Failure
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </section>
  );
}
