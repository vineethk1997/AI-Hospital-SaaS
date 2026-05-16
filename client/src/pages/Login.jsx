import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { login } from '../services/auth.service.js';

export default function Login() {
  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await login(Object.fromEntries(form));
    localStorage.setItem('token', response.token);
    window.location.href = '/intake';
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Sign in</h1>
        <div className="mt-6 space-y-4">
          <Input label="Hospital Slug" name="tenantSlug" placeholder="city-care" required />
          <Input label="Email" name="email" type="email" required />
          <Input label="Password" name="password" type="password" required />
          <Button type="submit" className="w-full">
            Continue
          </Button>
        </div>
      </form>
    </main>
  );
}
