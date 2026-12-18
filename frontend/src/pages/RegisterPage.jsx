import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  User as UserIcon,
  UserPlus,
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

// Styles reuse bm-* (BookingModal section) and ad-page (AdminDashboard section) from index.css
const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pl-10 pr-3.5 text-sm text-white outline-none placeholder:text-slate-500 hover:border-white/30';

function Field({ icon: Icon, label, error, children, className = '' }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-medium text-slate-300">{label}</label>
      <div className="bm-field relative">
        <Icon className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-teal-400" />
        {children}
        <span className="bm-underline" />
      </div>
      {error && <p className="mt-1 text-xs font-medium text-rose-400">{error.message}</p>}
    </div>
  );
}

function getStrength(pw = '') {
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  return pw ? Math.max(1, score) : 0;
}

const STRENGTH = [
  { label: '', color: 'bg-white/10', text: '' },
  { label: 'Weak', color: 'bg-rose-400', text: 'text-rose-300' },
  { label: 'Fair', color: 'bg-amber-300', text: 'text-amber-300' },
  { label: 'Good', color: 'bg-teal-400', text: 'text-teal-300' },
  { label: 'Strong', color: 'bg-teal-300', text: 'text-teal-300' },
];

export default function RegisterPage() {
  const { register: registerUser, loading } = useAuthStore();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const passwordVal = watch('password');
  const strength = getStrength(passwordVal);

  const onSubmit = async (values) => {
    const res = await registerUser({
      name: values.name,
      email: values.email,
      password: values.password,
    });
    if (res.success) {
      toast.success('Account created! Welcome to StayNest.');
      navigate('/dashboard');
    } else {
      toast.error(res.message);
    }
  };

  const toggle = (
    <button
      type="button"
      onClick={() => setShowPassword((v) => !v)}
      aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
      className="absolute right-2.5 top-2 z-10 rounded-md p-1 text-slate-500 transition hover:bg-white/10 hover:text-white"
    >
      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  return (
    <div className="ad-page flex min-h-[calc(100vh-4.5rem)] items-center justify-center px-4 py-10">
      <div className="bm-border w-full max-w-md rounded-[22px] p-[1.5px] shadow-2xl shadow-black/60">
        <div className="bm-card overflow-hidden rounded-[20px] p-7">
          {/* Header */}
          <div className="bm-head bm-in text-center">
            <div className="bm-logo mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white">
              <UserPlus className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">Create your account</h1>
            <p className="mt-1 text-sm text-slate-400">
              Browse available PG rooms and track your booking status
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <Field icon={UserIcon} label="Full Name" error={errors.name} className="bm-in bm-d1">
              <input
                type="text"
                placeholder="Aarav Mehta"
                {...register('name', {
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                })}
                className={inputClass}
              />
            </Field>

            <Field icon={Mail} label="Email Address" error={errors.email} className="bm-in bm-d2">
              <input
                type="email"
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: 'Enter a valid email address',
                  },
                })}
                className={inputClass}
              />
            </Field>

            <div className="bm-in bm-d3">
              <Field icon={KeyRound} label="Password" error={errors.password}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Minimum 6 characters required' },
                  })}
                  className={`${inputClass} pr-10`}
                />
                {toggle}
              </Field>

              {/* Strength meter */}
              <div className="mt-2 flex items-center gap-2" aria-live="polite">
                <div className="flex flex-1 gap-1">
                  {[1, 2, 3, 4].map((seg) => (
                    <span
                      key={seg}
                      className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                        strength >= seg ? STRENGTH[strength].color : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                <span className={`w-12 text-right text-[11px] font-semibold ${STRENGTH[strength].text}`}>
                  {STRENGTH[strength].label}
                </span>
              </div>
            </div>

            <Field
              icon={KeyRound}
              label="Confirm Password"
              error={errors.confirmPassword}
              className="bm-in bm-d4"
            >
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (val) => val === passwordVal || 'Passwords do not match',
                })}
                className={inputClass}
              />
            </Field>

            <div className="bm-in bm-d4">
              <button
                type="submit"
                disabled={loading}
                className="bm-primary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && (
                  <span className="bm-loader h-4 w-4 rounded-full border-2 border-white/40 border-t-white" />
                )}
                {loading ? 'Creating account...' : 'Create Account'}
                {!loading && <ArrowRight className="arrow h-4 w-4" />}
              </button>
            </div>
          </form>

          <p className="bm-in bm-d4 mt-5 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-teal-300 transition hover:text-teal-200 hover:underline"
            >
              Sign in
            </Link>
          </p>

          <span className="bm-line" />
        </div>
      </div>
    </div>
  );
}