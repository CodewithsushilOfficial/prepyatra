import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const PATTERNS = [
  { name: 'Two Pointers', desc: 'Pair, triplet, and sorted-array traversal in linear time.' },
  { name: 'Sliding Window', desc: 'Contiguous subarray or substring problems with dynamic bounds.' },
  { name: 'Binary Search', desc: 'Monotonic search spaces and sorted array partitioning.' },
  { name: 'Recursion', desc: 'Break problems into smaller self-similar subproblems.' },
  { name: 'Linked Lists', desc: 'Pointer manipulation, cycle detection, and in-place reversal.' },
  { name: 'Trees', desc: 'DFS, BFS, traversals, and hierarchical state.' },
  { name: 'Graphs', desc: 'Shortest paths, topological sort, and connected components.' },
  { name: 'Dynamic Programming', desc: 'Overlapping subproblems and optimal substructure.' },
  { name: 'Greedy Algorithms', desc: 'Locally optimal choices for global solutions.' },
  { name: 'Stack and Queue', desc: 'Monotonic stacks, sliding windows, and order-preserving queues.' },
];

export function PatternsAndDashboardSection() {
  return (
    <>
      <section className="border-t border-[var(--line)] bg-[var(--panel)] py-16">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
                Stop Memorising Problems. Start Understanding Patterns.
              </h2>
              <p className="text-sm text-[var(--mute)]">
                The real power of problem-solving comes from understanding the logic behind a problem.
              </p>
            </div>
            <Link
              href="/dashboard/patterns"
              className="px-4 py-2 rounded-lg bg-[var(--pri)] text-black text-sm font-semibold inline-flex items-center gap-1.5"
            >
              Explore DSA Patterns <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PATTERNS.map((p) => (
              <Link
                key={p.name}
                href="/dashboard/patterns"
                className="p-4 rounded-xl border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--pri)]/50 transition-colors space-y-1.5"
              >
                <h3 className="font-display font-bold text-sm text-[var(--ink)]">{p.name}</h3>
                <p className="text-xs text-[var(--mute)]">{p.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
            Every Small Step Counts. Make Your Progress Visible.
          </h2>
          <p className="text-sm text-[var(--mute)]">
            Your personal dashboard helps you understand how far you&apos;ve come and where you
            need to improve.
          </p>
        </div>
        <div className="p-6 rounded-xl border border-[var(--line)] bg-[var(--panel)] grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg border border-[var(--line)] bg-[var(--bg)]">
            <p className="text-xs text-[var(--mute)]">Total solved</p>
            <p className="font-display font-extrabold text-2xl text-[var(--ink)]">Live</p>
          </div>
          <div className="p-4 rounded-lg border border-[var(--line)] bg-[var(--bg)]">
            <p className="text-xs text-[var(--mute)]">Current streak</p>
            <p className="font-display font-extrabold text-2xl text-[var(--sun)]">Daily</p>
          </div>
          <div className="p-4 rounded-lg border border-[var(--line)] bg-[var(--bg)]">
            <p className="text-xs text-[var(--mute)]">Longest streak</p>
            <p className="font-display font-extrabold text-2xl text-[var(--ink)]">Tracked</p>
          </div>
          <div className="p-4 rounded-lg border border-[var(--line)] bg-[var(--bg)]">
            <p className="text-xs text-[var(--mute)]">Questions to revise</p>
            <p className="font-display font-extrabold text-2xl text-[var(--ink)]">Queued</p>
          </div>
        </div>
        <div>
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-lg bg-[var(--pri)] text-black text-sm font-semibold inline-flex items-center gap-2"
          >
            Start Tracking Your Progress <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
