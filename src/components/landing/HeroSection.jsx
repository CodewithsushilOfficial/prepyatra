import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const HERO_CHIPS = [
  { label: 'DSA Sheets', href: '/dashboard/dsa-sheets' },
  { label: 'Patterns', href: '/dashboard/patterns' },
  { label: 'Core CS', href: '/learn' },
  { label: 'SQL', href: '/dashboard/sql-sheet' },
  { label: 'System Design', href: '/dashboard/system-design' },
  { label: 'Resources', href: '/resources' },
];

export function HeroSection() {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 min-h-[90vh] flex flex-col justify-center pt-8 pb-12 text-center space-y-7">
      <h1 className="max-w-4xl mx-auto font-display font-extrabold text-4xl sm:text-6xl lg:text-[68px] tracking-tight leading-[1.06] break-words min-w-0 text-[var(--ink)]">
        Crack your dream <span className="text-[var(--pri-t)]">product company</span> from any college.
      </h1>
      <p className="text-base sm:text-lg text-[var(--mute)] max-w-2xl mx-auto leading-relaxed">
        Prepyatra brings DSA sheets, Core CS, SQL, patterns, and interview preparation into one
        calm, focused workspace.
      </p>

      <div className="flex flex-wrap justify-center gap-2.5 pt-1">
        {HERO_CHIPS.map((chip) => (
          <Link
            key={chip.label}
            href={chip.href}
            className="px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--panel)] text-sm font-medium text-[var(--mute)] hover:text-[var(--ink)] hover:border-[var(--pri)]/50 transition-colors"
          >
            {chip.label}
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap justify-center items-center gap-4 pt-2">
        <Link
          href="/login"
          className="min-h-[48px] px-7 py-3.5 rounded-full bg-[var(--pri)] text-black font-semibold text-base inline-flex items-center gap-2 hover:opacity-95 transition-opacity"
        >
          <span>Start Your Journey – It&apos;s Free</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/resources"
          className="min-h-[48px] px-5 py-3.5 text-[var(--ink)] font-medium text-base inline-flex items-center gap-1.5 hover:text-[var(--pri-t)] transition-colors"
        >
          <span>Explore Learning Resources</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <p className="text-sm text-[var(--mute)]">
        A clearer path to learning. A better way to prepare.
      </p>
    </section>
  );
}
