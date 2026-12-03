import Link from 'next/link';
import Logo from '@/components/ui/Logo';
import ThemeToggle from '@/components/ui/ThemeToggle';

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <header className="flex items-center justify-between px-6 py-4 border-b border-[var(--line)]">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-[var(--line)] bg-[var(--panel)] p-8">
          <h1 className="font-display text-2xl font-extrabold text-[var(--ink)]">
            Reset password
          </h1>
          <p className="text-sm text-[var(--mute)] mt-2">
            Enter your registered email address and we&apos;ll send you a password reset link.
          </p>
          <form className="mt-6 space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-[var(--ink)] mb-1.5">
                Email address
              </label>
              <input
                type="email"
                required
                placeholder="you@college.edu"
                className="w-full h-11 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:ring-2 focus:ring-[var(--sun)]"
              />
            </div>
            <button
              type="submit"
              className="w-full h-11 rounded-lg bg-[var(--pri)] hover:bg-[var(--pri-hover)] text-black font-semibold text-sm transition-colors"
            >
              Send reset link
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[var(--mute)]">
            Remembered your password?{' '}
            <Link href="/login" className="font-semibold text-[var(--pri-t)] hover:underline">
              Back to login
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
