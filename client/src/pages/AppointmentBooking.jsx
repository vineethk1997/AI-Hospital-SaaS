import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import { createAppointment } from '../services/appointment.service.js';

export default function AppointmentBooking() {
  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await createAppointment(Object.fromEntries(form));
    event.currentTarget.reset();
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">Book Appointment</h2>
      <div className="mt-6 space-y-4">
        <Input label="Department" name="department" placeholder="General Medicine" required />
        <Input label="Date and Time" name="scheduledAt" type="datetime-local" required />
        <Textarea label="Notes" name="notes" placeholder="Patient preferences or context" />
        <Button type="submit">Book Appointment</Button>
      </div>
    </form>
  );
}
