import Link from 'next/link';
import Logo from '@/components/ui/Logo';

export default function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--panel)] mt-24">
      <div className="mx-auto max-w-6xl px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <Logo subtitle="Your Journey. Your Preparation. Your Dream Company." />
          <p className="text-sm text-[var(--mute)] max-w-md pt-2">
            A centralized placement preparation ecosystem for students from every college.
            Structured DSA sheets, Core CS, SQL, System Design, and real progress tracking.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink)] mb-3">
            Preparation
          </h3>
          <ul className="space-y-2 text-sm text-[var(--mute)]">
            <li><Link href="/dsa-sheets" className="hover:text-[var(--ink)]">DSA Sheets</Link></li>
            <li><Link href="/learn" className="hover:text-[var(--ink)]">Core CS &amp; Playlists</Link></li>
            <li><Link href="/resources" className="hover:text-[var(--ink)]">Interview Resources</Link></li>
            <li><Link href="/dashboard" className="hover:text-[var(--ink)]">Student Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink)] mb-3">
            Platform
          </h3>
          <ul className="space-y-2 text-sm text-[var(--mute)]">
            <li><Link href="/about" className="hover:text-[var(--ink)]">About PrepYatra</Link></li>
            <li><Link href="/login" className="hover:text-[var(--ink)]">Sign In</Link></li>
            <li><Link href="/register" className="hover:text-[var(--ink)]">Create Free Account</Link></li>
            <li><Link href="/admin/dashboard" className="hover:text-[var(--ink)]">Admin Portal</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--line)] px-6 py-4 text-center text-xs text-[var(--mute)]">
        © 2026 PrepYatra. Built for focused placement preparation.
      </div>
    </footer>
  );
}
