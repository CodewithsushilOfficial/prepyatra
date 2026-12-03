import { Check, X, Target } from 'lucide-react';

export function AudienceAndComparisonSection() {
  return (
    <>
      <section className="border-t border-[var(--line)] bg-[var(--panel)] py-16">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
            Wherever You Start, You Belong Here.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Beginners', desc: 'Start with fundamentals and build confidence step by step.' },
              { title: 'College Students', desc: 'Balance semester coursework with structured placement prep.' },
              { title: 'Placement Aspirants', desc: 'Focus on company-wise patterns, SQL, and interview Q&A.' },
              { title: 'Self-Learners', desc: 'Stay consistent with visible streaks and personal notes.' },
            ].map((a) => (
              <div key={a.title} className="p-5 rounded-xl border border-[var(--line)] bg-[var(--bg)] space-y-1.5">
                <Target className="w-4 h-4 text-[var(--pri-t)]" />
                <h3 className="font-display font-bold text-base text-[var(--ink)]">{a.title}</h3>
                <p className="text-sm text-[var(--mute)]">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
          Less Confusion. More Clarity. Better Preparation.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl border border-[var(--line)] bg-[var(--panel)] space-y-3">
            <h3 className="font-display font-bold text-base text-[var(--mute)]">Traditional preparation</h3>
            <ul className="space-y-2 text-sm text-[var(--mute)]">
              {[
                'Scattered resources',
                'Random question practice',
                'Untracked progress',
                'Forgotten difficult questions',
                'Inconsistent routines',
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <X className="w-4 h-4 text-[var(--danger)] shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-6 rounded-xl border border-[var(--pri)]/40 bg-[var(--panel)] space-y-3">
            <h3 className="font-display font-bold text-base text-[var(--pri-t)]">Prepyatra</h3>
            <ul className="space-y-2 text-sm text-[var(--ink)]">
              {[
                'Organised learning resources',
                'Structured practice sheets',
                'Personal progress tracking',
                'Bookmarks and revision',
                'Visible learning activity',
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[var(--ok)] shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-[var(--panel)] text-[var(--ink)] py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl">
            You Don&apos;t Have to Win Every Day. Just Don&apos;t Stop Showing Up.
          </h2>
          <p className="text-sm sm:text-base text-[var(--mute)] leading-relaxed">
            One question today. One concept tomorrow. One stronger version of yourself every day.
            There will be difficult days. Problems that take hours to solve. Concepts that
            require multiple attempts. That&apos;s okay. Every expert was once a beginner. Start
            where you are. Use what you have. Make today count.
          </p>
        </div>
      </section>
    </>
  );
}
