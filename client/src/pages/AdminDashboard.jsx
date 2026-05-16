import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Pencil,
  Plus,
  Stethoscope,
  Trash2,
  Users
} from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { getDashboardAnalytics } from '../services/admin.service.js';
import { createDoctor, deleteDoctor, listDoctors, updateDoctor } from '../services/doctor.service.js';

const emptyDoctorForm = {
  name: '',
  specialty: '',
  department: '',
  experience: '',
  slots: []
};

const emptySlotForm = {
  label: '',
  startsAt: ''
};

const severityStyles = {
  low: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  high: 'bg-red-50 text-red-700 ring-red-200'
};

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: ClipboardList },
  { id: 'emergency', label: 'Emergency', icon: AlertTriangle },
  { id: 'doctors', label: 'Doctors', icon: Users }
];

const formatDateTime = (value) =>
  value
    ? new Intl.DateTimeFormat('en-IN', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      }).format(new Date(value))
    : 'Not scheduled';

const shortDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric'
  }).format(new Date(value));

const buildTrendData = (appointments) => {
  const buckets = new Map();

  appointments.forEach((appointment) => {
    const key = shortDate(appointment.scheduledAt);
    buckets.set(key, (buckets.get(key) || 0) + 1);
  });

  return [...buckets.entries()].slice(-10).map(([label, value]) => ({ label, value }));
};

const buildDepartmentLoad = (appointments) => {
  const buckets = new Map();

  appointments.forEach((appointment) => {
    buckets.set(appointment.department, (buckets.get(appointment.department) || 0) + 1);
  });

  return [...buckets.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
};

function BarChart({ title, data }) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
      <div className="mt-4 space-y-3">
        {data.length ? (
          data.map((item) => (
            <div key={item.label} className="grid grid-cols-[100px_1fr_36px] items-center gap-3 text-sm">
              <span className="truncate font-medium text-slate-600">{item.label}</span>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-cyan-700" style={{ width: `${(item.value / maxValue) * 100}%` }} />
              </div>
              <span className="text-right font-semibold text-slate-900">{item.value}</span>
            </div>
          ))
        ) : (
          <p className="rounded-md bg-slate-50 px-4 py-5 text-sm text-slate-600">Seed data to view this chart.</p>
        )}
      </div>
    </section>
  );
}

function MetricCard({ label, value, icon: Icon, tone = 'cyan' }) {
  const toneClass = tone === 'red' ? 'bg-red-50 text-red-700' : 'bg-cyan-50 text-cyan-700';

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
        </div>
        <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${toneClass}`}>
          <Icon size={21} />
        </span>
      </div>
    </article>
  );
}

function AppointmentCard({ appointment }) {
  return (
    <article
      className={`rounded-lg border bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${
        appointment.emergencyFlag ? 'border-red-200 bg-red-50/40' : 'border-slate-200'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Patient Symptoms</p>
          <h4 className="mt-1 font-semibold text-slate-950">{appointment.patientSymptoms}</h4>
        </div>
        {appointment.emergencyFlag ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
            <AlertTriangle size={14} />
            Emergency
          </span>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-slate-500">Patient</p>
          <p className="font-semibold text-slate-900">{appointment.patientDetails?.fullName || 'Walk-in patient'}</p>
          <p className="text-xs text-slate-500">{appointment.patientDetails?.phone || 'No phone recorded'}</p>
        </div>
        <div>
          <p className="text-slate-500">Department</p>
          <p className="font-semibold text-slate-900">{appointment.department}</p>
        </div>
        <div>
          <p className="text-slate-500">Doctor</p>
          <p className="font-semibold text-slate-900">{appointment.doctor?.name || 'Unassigned'}</p>
        </div>
        <div>
          <p className="text-slate-500">Slot</p>
          <p className="font-semibold text-slate-900">{appointment.slot?.label || formatDateTime(appointment.scheduledAt)}</p>
        </div>
        <div>
          <p className="text-slate-500">Severity</p>
          <span
            className={`mt-1 inline-flex rounded-md px-2 py-1 text-xs font-semibold capitalize ring-1 ${
              severityStyles[appointment.severity] || severityStyles.medium
            }`}
          >
            {appointment.severity}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function AdminDashboard() {
  const [activeView, setActiveView] = useState('overview');
  const [analytics, setAnalytics] = useState({
    metrics: { totalAppointments: 0, emergencyAppointments: 0, totalDoctors: 0, totalDepartments: 0 },
    appointments: [],
    emergencyAppointments: []
  });
  const [doctors, setDoctors] = useState([]);
  const [doctorForm, setDoctorForm] = useState(emptyDoctorForm);
  const [slotForm, setSlotForm] = useState(emptySlotForm);
  const [editingDoctorId, setEditingDoctorId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const departments = useMemo(() => [...new Set(doctors.map((doctor) => doctor.department))], [doctors]);
  const trendData = useMemo(() => buildTrendData(analytics.appointments), [analytics.appointments]);
  const departmentLoad = useMemo(() => buildDepartmentLoad(analytics.appointments), [analytics.appointments]);

  const refreshAdminData = async () => {
    const [analyticsResponse, doctorsResponse] = await Promise.all([getDashboardAnalytics(), listDoctors()]);
    setAnalytics(analyticsResponse);
    setDoctors(doctorsResponse.doctors);
  };

  useEffect(() => {
    refreshAdminData().catch(() => setError('Unable to load admin dashboard data.'));
  }, []);

  const resetDoctorForm = () => {
    setDoctorForm(emptyDoctorForm);
    setSlotForm(emptySlotForm);
    setEditingDoctorId(null);
  };

  const handleDoctorChange = (event) => {
    setDoctorForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleAddSlot = () => {
    if (!slotForm.label || !slotForm.startsAt) {
      setError('Slot label and time are required.');
      return;
    }

    setDoctorForm((current) => ({
      ...current,
      slots: [
        ...current.slots,
        {
          id: `slot-${Date.now()}`,
          label: slotForm.label,
          startsAt: new Date(slotForm.startsAt).toISOString()
        }
      ]
    }));
    setSlotForm(emptySlotForm);
    setError('');
  };

  const handleRemoveSlot = (slotId) => {
    setDoctorForm((current) => ({
      ...current,
      slots: current.slots.filter((slot) => slot.id !== slotId)
    }));
  };

  const handleEditDoctor = (doctor) => {
    setEditingDoctorId(doctor.id);
    setDoctorForm({
      name: doctor.name,
      specialty: doctor.specialty,
      department: doctor.department,
      experience: doctor.experience,
      slots: doctor.slots || []
    });
    setActiveView('doctors');
  };

  const handleSaveDoctor = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);

    try {
      if (editingDoctorId) {
        await updateDoctor(editingDoctorId, doctorForm);
      } else {
        await createDoctor(doctorForm);
      }

      resetDoctorForm();
      await refreshAdminData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save doctor.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteDoctor = async (doctorId) => {
    await deleteDoctor(doctorId);
    await refreshAdminData();
  };

  return (
    <section className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-6 lg:self-start">
        <p className="px-3 py-2 text-sm font-semibold text-slate-500">Admin Console</p>
        <nav className="grid gap-1">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveView(id)}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-semibold transition-colors ${
                activeView === id ? 'bg-cyan-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="space-y-6">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-cyan-700">Phase 2</p>
            <h2 className="text-2xl font-semibold text-slate-950 sm:text-3xl">Hospital Admin Dashboard</h2>
          </div>
          <p className="text-sm text-slate-600">{departments.length} departments configured</p>
        </header>

        {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p> : null}

        {activeView === 'overview' ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard label="Total Appointments" value={analytics.metrics.totalAppointments} icon={CalendarDays} />
              <MetricCard label="Emergency Appointments" value={analytics.metrics.emergencyAppointments} icon={AlertTriangle} tone="red" />
              <MetricCard label="Total Doctors" value={analytics.metrics.totalDoctors} icon={Stethoscope} />
              <MetricCard label="Departments" value={analytics.metrics.totalDepartments} icon={LayoutDashboard} />
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <BarChart title="OPD Load Trend" data={trendData} />
              <BarChart title="Department Load" data={departmentLoad} />
            </div>

            <section className="rounded-lg border border-red-200 bg-white p-5 shadow-sm">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-red-800">
                <AlertTriangle size={18} />
                Emergency Queue
              </h3>
              <div className="mt-4 space-y-3">
                {analytics.emergencyAppointments.length ? (
                  analytics.emergencyAppointments.map((appointment) => (
                    <AppointmentCard key={appointment._id} appointment={appointment} />
                  ))
                ) : (
                  <p className="rounded-md bg-slate-50 px-4 py-5 text-sm text-slate-600">No emergency appointments right now.</p>
                )}
              </div>
            </section>
          </div>
        ) : null}

        {activeView === 'appointments' ? (
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-950">Appointment Management</h3>
            <div className="mt-4 space-y-3">
              {analytics.appointments.length ? (
                analytics.appointments.map((appointment) => <AppointmentCard key={appointment._id} appointment={appointment} />)
              ) : (
                <p className="rounded-md bg-slate-50 px-4 py-5 text-sm text-slate-600">No appointments booked yet.</p>
              )}
            </div>
          </section>
        ) : null}

        {activeView === 'emergency' ? (
          <section className="rounded-lg border border-red-200 bg-white p-5 shadow-sm">
            <h3 className="text-xl font-semibold text-red-800">Emergency Appointments</h3>
            <div className="mt-4 space-y-3">
              {analytics.emergencyAppointments.length ? (
                analytics.emergencyAppointments.map((appointment) => (
                  <AppointmentCard key={appointment._id} appointment={appointment} />
                ))
              ) : (
                <p className="rounded-md bg-slate-50 px-4 py-5 text-sm text-slate-600">No emergency appointments right now.</p>
              )}
            </div>
          </section>
        ) : null}

        {activeView === 'doctors' ? (
          <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
            <form onSubmit={handleSaveDoctor} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-950">{editingDoctorId ? 'Edit Doctor' : 'Add Doctor'}</h3>
              <div className="mt-4 space-y-4">
                <Input label="Doctor Name" name="name" value={doctorForm.name} onChange={handleDoctorChange} required />
                <Input label="Specialization" name="specialty" value={doctorForm.specialty} onChange={handleDoctorChange} required />
                <Input label="Department" name="department" value={doctorForm.department} onChange={handleDoctorChange} required />
                <Input label="Experience" name="experience" value={doctorForm.experience} onChange={handleDoctorChange} required />

                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm font-semibold text-slate-700">Slots</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    <Input
                      label="Label"
                      value={slotForm.label}
                      onChange={(event) => setSlotForm((current) => ({ ...current, label: event.target.value }))}
                      placeholder="Tomorrow, 10:00 AM"
                    />
                    <Input
                      label="Time"
                      type="datetime-local"
                      value={slotForm.startsAt}
                      onChange={(event) => setSlotForm((current) => ({ ...current, startsAt: event.target.value }))}
                    />
                    <button
                      type="button"
                      onClick={handleAddSlot}
                      className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-slate-900 px-3 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    {doctorForm.slots.map((slot) => (
                      <div key={slot.id} className="flex items-center justify-between gap-3 rounded-md bg-slate-50 px-3 py-2 text-sm">
                        <span>{slot.label || formatDateTime(slot.startsAt)}</span>
                        <button type="button" onClick={() => handleRemoveSlot(slot.id)} className="text-red-700 hover:text-red-800">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button type="submit" disabled={isSaving} className="inline-flex items-center justify-center gap-2">
                    <Plus size={16} />
                    {isSaving ? 'Saving...' : editingDoctorId ? 'Update Doctor' : 'Add Doctor'}
                  </Button>
                  {editingDoctorId ? (
                    <button type="button" onClick={resetDoctorForm} className="rounded-md px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
                      Cancel
                    </button>
                  ) : null}
                </div>
              </div>
            </form>

            <div className="space-y-3">
              {doctors.map((doctor) => (
                <article key={doctor.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-950">{doctor.name}</h4>
                      <p className="text-sm text-slate-600">{doctor.specialty}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                        <span className="rounded-md bg-cyan-50 px-2 py-1 text-cyan-700">{doctor.department}</span>
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">{doctor.experience}</span>
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">{doctor.slots?.length || 0} slots</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => handleEditDoctor(doctor)} className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50">
                        <Pencil size={16} />
                      </button>
                      <button type="button" onClick={() => handleDeleteDoctor(doctor.id)} className="rounded-md border border-red-200 p-2 text-red-700 hover:bg-red-50">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </section>
  );
}
