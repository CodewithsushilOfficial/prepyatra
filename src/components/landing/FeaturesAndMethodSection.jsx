import Link from 'next/link';
import {
  ArrowRight,
  Code2,
  Database,
  Cpu,
  Building2,
  Brain,
  Network,
  MessageSquare,
  FileText,
  Layers,
} from 'lucide-react';

const FEATURES = [
  { icon: Code2, title: 'DSA Preparation Sheets', desc: 'Structured problem sets grouped by topic and difficulty.', href: '/dashboard/dsa-sheets' },
  { icon: Layers, title: 'DSA Patterns', desc: 'Master reusable problem-solving cues and templates.', href: '/dashboard/patterns' },
  { icon: Database, title: 'SQL Practice', desc: 'Real-world query practice for technical rounds.', href: '/dashboard/sql-sheet' },
  { icon: Cpu, title: 'Core Computer Science', desc: 'OS, CN, DBMS, and OOPs notes with quick checks.', href: '/learn' },
  { icon: Building2, title: 'Company-wise Preparation', desc: 'Frequency-sorted questions asked by top companies.', href: '/dashboard/company-wise-dsa' },
  { icon: Brain, title: 'Aptitude and Logical Reasoning', desc: 'Quantitative and logical reasoning practice sets.', href: '/dsa-sheets', soon: true },
  { icon: Network, title: 'System Design', desc: 'Scalability fundamentals and architecture breakdowns.', href: '/dashboard/system-design' },
  { icon: MessageSquare, title: 'Interview and HR Preparation', desc: 'Model answers and STAR frameworks for interviews.', href: '/resources' },
  { icon: FileText, title: 'Career Resources and Resume Templates', desc: 'Clean resume templates and placement tips.', href: '/resources' },
];

const METHOD_STEPS = [
  { num: '01', title: 'LEARN', desc: 'Understand concepts and strengthen fundamentals.' },
  { num: '02', title: 'PRACTISE', desc: 'Solve questions through organised learning sheets.' },
  { num: '03', title: 'TRACK', desc: 'Mark solved questions and monitor your progress.' },
  { num: '04', title: 'REVISE', desc: 'Revisit difficult questions, bookmarks and personal notes.' },
  { num: '05', title: 'GROW', desc: 'Build confidence and move towards your placement goals.' },
];

export function FeaturesAndMethodSection() {
  return (
    <>
      <section className="border-t border-[var(--line)] bg-[var(--panel)] py-16">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
              Your Complete Placement Preparation Toolkit.
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <Link
                  key={f.title}
                  href={f.href}
                  className="group p-5 rounded-xl border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--pri)]/50 transition-colors duration-150 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-[var(--pri-t)]" />
                      {f.soon && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/15 text-amber-300">
                          Coming Soon
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-base text-[var(--ink)]">{f.title}</h3>
                    <p className="text-sm text-[var(--mute)]">{f.desc}</p>
                  </div>
                  <span className="text-xs font-medium text-[var(--pri-t)] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
            Don&apos;t Just Solve More. Learn How to Solve Better.
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {METHOD_STEPS.map((s) => (
            <div key={s.num} className="p-4 rounded-xl border border-[var(--line)] bg-[var(--panel)] space-y-1.5">
              <span className="font-mono text-xs font-semibold text-[var(--pri-t)]">{s.num}</span>
              <h3 className="font-display font-bold text-sm text-[var(--ink)]">{s.title}</h3>
              <p className="text-xs text-[var(--mute)] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
