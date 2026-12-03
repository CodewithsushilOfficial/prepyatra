'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowRight, AlertCircle } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { registerSchema } from '@/lib/validators/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(data) {
    setServerError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error || 'Failed to register');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setServerError('Network error. Please try again.');
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <header className="flex items-center justify-between px-6 py-4 border-b border-[var(--line)]">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-[var(--line)] bg-[var(--panel)] p-8">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-extrabold text-[var(--ink)]">
              Start your PrepYatra
            </h1>
            <p className="text-sm text-[var(--mute)] mt-1">
              Create your free student account to track sheets, streaks, and progress.
            </p>
          </div>

          {serverError && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-[var(--ink)] mb-1.5">
                Full name
              </label>
              <input
                type="text"
                {...register('name')}
                placeholder="Aarav Sharma"
                className="w-full h-11 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:ring-2 focus:ring-[var(--sun)]"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[var(--ink)] mb-1.5">
                Email address
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="you@college.edu"
                suppressHydrationWarning
                className="w-full h-11 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:ring-2 focus:ring-[var(--sun)]"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[var(--ink)] mb-1.5">
                Password
              </label>
              <input
                type="password"
                {...register('password')}
                placeholder="At least 6 characters"
                className="w-full h-11 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:ring-2 focus:ring-[var(--sun)]"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[13px] font-semibold text-[var(--ink)] mb-1.5">
                  College (optional)
                </label>
                <input
                  type="text"
                  {...register('college')}
                  placeholder="NIT / IIT / Tier-3"
                  className="w-full h-11 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:ring-2 focus:ring-[var(--sun)]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[var(--ink)] mb-1.5">
                  Target Role (optional)
                </label>
                <input
                  type="text"
                  {...register('targetRole')}
                  placeholder="SDE / Backend"
                  className="w-full h-11 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:ring-2 focus:ring-[var(--sun)]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--pri)] hover:bg-[var(--pri-hover)] text-black font-semibold text-sm transition-colors disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--mute)]">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-[var(--pri-t)] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
