import { useEffect, useState } from 'react';
import { getDashboardSummary } from '../services/admin.service.js';

export default function AdminDashboard() {
  const [summary, setSummary] = useState({ patients: 0, intakes: 0, appointments: 0 });

  useEffect(() => {
    getDashboardSummary().then((response) => setSummary(response.summary));
  }, []);

  return (
    <section>
      <h2 className="text-xl font-semibold text-slate-950">Hospital Admin Dashboard</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {Object.entries(summary).map(([label, value]) => (
          <article key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium capitalize text-slate-600">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
