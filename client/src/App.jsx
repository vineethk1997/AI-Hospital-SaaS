import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AppointmentBooking from './pages/AppointmentBooking.jsx';
import Login from './pages/Login.jsx';
import SymptomIntake from './pages/SymptomIntake.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/intake" replace />} />
        <Route path="/intake" element={<SymptomIntake />} />
        <Route path="/appointments" element={<AppointmentBooking />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>
    </Routes>
  );
}
