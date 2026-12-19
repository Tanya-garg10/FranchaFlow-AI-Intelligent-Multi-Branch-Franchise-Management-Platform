import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { BrandMark } from './shared';

function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF9] text-[#18181B]">
      <header className="px-5 sm:px-8 h-16 flex items-center justify-between border-b border-[#E4E4E7]/70">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-[#18181B]"
        >
          <BrandMark className="w-6 h-6" />
          <span>FranchaFlow AI</span>
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#71717A] hover:text-[#18181B] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to website
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[400px]">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">{title}</h1>
            <p className="mt-1.5 text-[13px] text-[#71717A]">{subtitle}</p>
          </div>
          <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 sm:p-7 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
            {children}
          </div>
          <div className="mt-5 text-center text-xs text-[#71717A]">{footer}</div>
        </div>
      </main>
    </div>
  );
}

export function LoginPage() {
  const { login, pushToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/app/dashboard';

  const [email, setEmail] = useState('elena.park@franchaflow.io');
  const [password, setPassword] = useState('Password123!');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error || 'Unable to sign in.');
      return;
    }
    pushToast(
      `Welcome back, ${result.user?.name.split(' ')[0]}`,
      `Signed in as ${result.user?.role} · ${result.user?.organization}.`,
      'success'
    );
    navigate(from.startsWith('/app') ? from : '/app/dashboard', { replace: true });
  };

  const quickSignIn = (demoEmail: string) => {
    setError('');
    const result = login(demoEmail, 'Password123!');
    if (result.ok) {
      pushToast(
        `Welcome back, ${result.user?.name.split(' ')[0]}`,
        `Scoped to ${result.user?.assignedRegion}.`,
        'success'
      );
      navigate('/app/dashboard', { replace: true });
    }
  };

  return (
    <AuthShell
      title="Sign in to FranchaFlow AI"
      subtitle="Enter your credentials to access your franchise workspace."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-[#7655D9] hover:text-[#6445C4]">
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-xs text-[#B91C1C]">
            <AlertCircle className="mt-0.5 w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Work email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
          />
        </label>

        <label className="block">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium text-[#3F3F46]">Password</span>
            <Link to="/forgot-password" className="text-xs font-medium text-[#7655D9] hover:text-[#6445C4]">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
          />
        </label>

        <button
          type="submit"
          className="w-full rounded-md bg-[#7655D9] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#6445C4]"
        >
          Sign In
        </button>
      </form>

      <div className="mt-6 border-t border-[#E4E4E7] pt-4">
        <p className="mb-2.5 text-[11px] font-medium text-[#71717A]">Demo workspaces</p>
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => quickSignIn('elena.park@franchaflow.io')}
            className="flex items-center justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAF9] px-3 py-2 text-left text-xs transition-colors hover:bg-[#F4F4F5]"
          >
            <span className="font-medium text-[#18181B]">Operations Director</span>
            <span className="text-[#71717A]">All Regions</span>
          </button>
          <button
            type="button"
            onClick={() => quickSignIn('marcus.holloway@franchaflow.io')}
            className="flex items-center justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAF9] px-3 py-2 text-left text-xs transition-colors hover:bg-[#F4F4F5]"
          >
            <span className="font-medium text-[#18181B]">Regional Manager</span>
            <span className="text-[#71717A]">North America</span>
          </button>
        </div>
      </div>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register, pushToast } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Franchise Owner');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const result = register({ name, organization, email, password, role });
    if (!result.ok) {
      setError(result.error || 'Unable to create account.');
      return;
    }
    pushToast('Workspace created', `Signed in as ${result.user?.role}.`, 'success');
    navigate('/app/dashboard', { replace: true });
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start managing your franchise branches in one place."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#7655D9] hover:text-[#6445C4]">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-xs text-[#B91C1C]">
            <AlertCircle className="mt-0.5 w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Full name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Organization</span>
          <input
            required
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Northstar Hospitality Group"
            className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Role</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#7655D9]"
          >
            <option value="Franchise Owner">Franchise Owner</option>
            <option value="Operations Director">Operations Director</option>
            <option value="Regional Manager">Regional Manager</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Work email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@company.com"
            className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Password</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
          />
        </label>

        <button
          type="submit"
          className="w-full rounded-md bg-[#7655D9] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#6445C4]"
        >
          Create Account
        </button>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll send a password reset link to your work email."
      footer={
        <>
          Remembered your password?{' '}
          <Link to="/login" className="font-medium text-[#7655D9] hover:text-[#6445C4]">
            Back to sign in
          </Link>
        </>
      }
    >
      {sent ? (
        <div className="space-y-4 text-center py-2">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#18181B]">Check your inbox</p>
            <p className="mt-1 text-xs leading-relaxed text-[#71717A]">
              If an account exists for <span className="font-medium text-[#18181B]">{email}</span>, we&apos;ve sent instructions to reset your password.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-block w-full rounded-md border border-[#E4E4E7] px-4 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
          >
            Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#3F3F46]">Work email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-md bg-[#7655D9] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#6445C4]"
          >
            Send Reset Link
          </button>
        </form>
      )}
    </AuthShell>
  );
}
