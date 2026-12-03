import { BookOpen, Code2, BarChart3, Briefcase } from 'lucide-react';

const PROBLEMS = [
  { title: 'Too Many Resources', desc: 'Finding quality learning resources becomes overwhelming.' },
  { title: 'No Clear Direction', desc: "You don't know what to learn next." },
  { title: 'No Progress Tracking', desc: 'You practise but struggle to measure improvement.' },
  { title: 'Inconsistent Preparation', desc: 'Without a structured routine, it becomes difficult to stay consistent.' },
];

const PILLARS = [
  { icon: BookOpen, title: 'LEARN', desc: 'Build strong technical fundamentals.' },
  { icon: Code2, title: 'PRACTISE', desc: 'Solve structured questions and improve problem-solving.' },
  { icon: BarChart3, title: 'TRACK', desc: 'Monitor progress, learning streaks and activity.' },
  { icon: Briefcase, title: 'PREPARE', desc: 'Get ready for technical and HR interviews.' },
];

export function ProblemAndIntroSection() {
  return (
    <>
      <section className="border-t border-[var(--line)] bg-[var(--panel)] py-16">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
              Preparation Shouldn&apos;t Feel Like Getting Lost.
            </h2>
            <p className="text-sm text-[var(--mute)]">
              You want to crack your dream company. You start watching tutorials, downloading
              sheets and saving resources. But somewhere along the way, you lose track.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROBLEMS.map((p) => (
              <div key={p.title} className="p-5 rounded-xl border border-[var(--line)] bg-[var(--bg)] space-y-1.5">
                <h3 className="font-display font-bold text-base text-[var(--ink)]">{p.title}</h3>
                <p className="text-sm text-[var(--mute)]">{p.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-sm font-medium text-[var(--ink)]">
            &ldquo;You don&apos;t need another collection of random resources. You need a clear
            path forward.&rdquo;
          </p>
        </div>
      </section>

      <section className="py-16 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
            One Platform. Every Step of Your Placement Journey.
          </h2>
          <p className="text-sm text-[var(--mute)]">
            Prepyatra helps students learn, practise, revise and track their placement
            preparation in one organised ecosystem.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="p-5 rounded-xl border border-[var(--line)] bg-[var(--panel)] space-y-2">
                <Icon className="w-5 h-5 text-[var(--pri-t)]" />
                <h3 className="font-display font-bold text-sm tracking-wide text-[var(--ink)]">{item.title}</h3>
                <p className="text-sm text-[var(--mute)]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
