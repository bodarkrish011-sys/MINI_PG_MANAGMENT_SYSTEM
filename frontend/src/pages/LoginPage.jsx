import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

// Styles reuse bm-* (BookingModal section) and ad-page (AdminDashboard section) from index.css
const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pl-10 pr-3.5 text-sm text-white outline-none placeholder:text-slate-500 hover:border-white/30';

export default function LoginPage() {
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values) => {
    const res = await login(values);
    if (res.success) {
      toast.success(`Welcome back, ${res.user.name}!`);
      navigate(res.user.role === 'Admin' ? '/admin' : '/dashboard');
    } else {
      toast.error(res.message);
    }
  };

  const fillDemo = (email, password) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
  };

  return (
    <div className="ad-page flex min-h-[calc(100vh-4.5rem)] items-center justify-center px-4 py-10">
      <div className="bm-border w-full max-w-md rounded-[22px] p-[1.5px] shadow-2xl shadow-black/60">
        <div className="bm-card overflow-hidden rounded-[20px] p-7">
          {/* Header */}
          <div className="bm-head bm-in text-center">
            <div className="bm-logo mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white">
              <Building2 className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">Sign in to StayNest</h1>
            <p className="mt-1 text-sm text-slate-400">
              Book PG rooms or manage occupancy and requests
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="bm-in bm-d1">
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Email Address</label>
              <div className="bm-field relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-teal-400" />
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
                <span className="bm-underline" />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-rose-400">{errors.email.message}</p>
              )}
            </div>

            <div className="bm-in bm-d2">
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Password</label>
              <div className="bm-field relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-teal-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Password is required',
                  })}
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-2 rounded-md p-1 text-slate-500 transition hover:bg-white/10 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <span className="bm-underline" />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-rose-400">{errors.password.message}</p>
              )}
            </div>

            <div className="bm-in bm-d3">
              <button
                type="submit"
                disabled={loading}
                className="bm-primary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && (
                  <span className="bm-loader h-4 w-4 rounded-full border-2 border-white/40 border-t-white" />
                )}
                {loading ? 'Signing in...' : 'Sign In'}
                {!loading && <ArrowRight className="arrow h-4 w-4" />}
              </button>
            </div>
          </form>

          {/* Demo credentials */}
          <div className="bm-in bm-d4 bm-chip mt-6">
            <div className="bm-chip-inner p-3.5">
              <p className="text-xs font-semibold text-slate-300">Quick Demo Credentials</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('admin@minipg.com', 'Admin@123')}
                  className="bm-secondary flex items-center justify-center gap-1.5 rounded-lg border border-teal-400/30 bg-teal-400/10 px-2.5 py-2 text-xs font-semibold text-teal-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Fill Admin
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('aarav@minipg.com', 'User@123')}
                  className="bm-secondary flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-2 text-xs font-semibold text-slate-300"
                >
                  <UserIcon className="h-3.5 w-3.5" />
                  Fill User
                </button>
              </div>
            </div>
          </div>

          <p className="bm-in bm-d4 mt-5 text-center text-sm text-slate-400">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-teal-300 transition hover:text-teal-200 hover:underline"
            >
              Create one
            </Link>
          </p>

          <span className="bm-line" />
        </div>
      </div>
    </div>
  );
}