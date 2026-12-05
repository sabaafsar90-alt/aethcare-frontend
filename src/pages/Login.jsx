import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, Phone, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('patient');
  const [error, setError] = useState('');

  const { login, register, authLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    try {
      if (mode === 'login') {
        await login({ email: email.trim(), password });
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          phone: phone.trim(),
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (mode === 'login'
            ? 'Unable to sign in. Please verify your credentials.'
            : 'Unable to create your account.')
      );
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-65px)] items-center justify-center overflow-hidden bg-[#060d18] px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/4 h-72 w-72 rounded-full bg-[#00f5d4]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-1/4 h-72 w-72 rounded-full bg-[#00bbf9]/10 blur-3xl"
      />

      <div className="clinical-glass-strong relative w-full max-w-md rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="text-center">
          <p className="text-xs font-medium text-[#00f5d4]">AetherCare Access</p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-slate-50">
            {mode === 'login' ? 'Sign In to Portal' : 'Create Clinical Account'}
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            {mode === 'login'
              ? 'Access scheduled specialist consultations and visit status updates.'
              : 'Register as a patient to book appointments or as an administrator to manage clinical queues.'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-[#060d18] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-[#0f1c2e] text-[#00f5d4] border border-[#00f5d4]/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'register'
                ? 'bg-[#0f1c2e] text-[#00f5d4] border border-[#00f5d4]/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Alvarez"
                    required
                    className="w-full rounded-lg border border-slate-700 bg-[#060d18] py-2.5 pr-3.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00f5d4] focus:outline-none focus:ring-1 focus:ring-[#00f5d4]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-phone" className="block text-xs font-medium text-slate-300">
                  Phone Number
                </label>
                <div className="relative mt-1.5">
                  <Phone
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-8910"
                    className="w-full rounded-lg border border-slate-700 bg-[#060d18] py-2.5 pr-3.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00f5d4] focus:outline-none focus:ring-1 focus:ring-[#00f5d4]"
                  />
                </div>
              </div>

              <div>
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Shield className="h-3.5 w-3.5 text-[#00bbf9]" aria-hidden="true" />
                  <span>Account Role</span>
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRole('patient')}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                      role === 'patient'
                        ? 'border-[#00f5d4] bg-[#00f5d4]/15 text-[#00f5d4]'
                        : 'border-slate-700 bg-[#060d18] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Patient
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                      role === 'admin'
                        ? 'border-[#00bbf9] bg-[#00bbf9]/15 text-[#00bbf9]'
                        : 'border-slate-700 bg-[#060d18] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Admin Coordinator
                  </button>
                </div>
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hospital.org"
                required
                className="w-full rounded-lg border border-slate-700 bg-[#060d18] py-2.5 pr-3.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00f5d4] focus:outline-none focus:ring-1 focus:ring-[#00f5d4]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
                className="w-full rounded-lg border border-slate-700 bg-[#060d18] py-2.5 pr-3.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#00f5d4] focus:outline-none focus:ring-1 focus:ring-[#00f5d4]"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00f5d4] px-4 py-2.5 text-sm font-semibold text-[#060d18] transition-colors hover:bg-[#00bbf9] disabled:opacity-60"
          >
            <span>
              {authLoading
                ? 'Authenticating...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
