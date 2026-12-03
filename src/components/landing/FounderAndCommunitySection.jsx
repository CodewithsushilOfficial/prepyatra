import Link from 'next/link';
import { ArrowRight, Users, Globe } from 'lucide-react';

export function FounderAndCommunitySection() {
  return (
    <>
      <section id="founder" className="py-16 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-6">
        <div className="space-y-2">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)]">
            Built With a Belief That Every Student Deserves a Direction.
          </h2>
        </div>
        <div className="p-6 sm:p-8 rounded-2xl border border-[var(--line)] bg-[var(--panel)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 rounded-xl border border-(--line) bg-(--bg) overflow-hidden flex flex-col">
            <div className="w-full bg-(--bg-secondary) flex items-center justify-center p-2">
              <img
                src="https://iili.io/onvwRwJ.jpg"
                alt="Sushil Kumar Kushwaha"
                className="w-full h-auto max-h-[380px] object-contain rounded-lg"
              />
            </div>
            <div className="px-4 py-3 border-t border-(--line) text-center bg-(--panel)">
              <p className="font-display font-bold text-base text-(--ink)">Sushil Kumar Kushwaha</p>
              <p className="text-xs text-(--pri-t) mt-0.5">Founder &amp; Builder, Prepyatra</p>
            </div>
          </div>
          <div className="md:col-span-7 space-y-4 text-sm text-[var(--mute)] leading-relaxed">
            <span className="inline-flex items-center px-3 py-1 rounded-full border border-[var(--line)] bg-[var(--bg)] text-xs font-medium text-[var(--pri-t)]">
              Meet the founder
            </span>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--ink)]">
              Hi, I&apos;m <span className="text-[var(--pri-t)]">Sushil Kumar Kushwaha</span>
            </h3>
            <p>
              I believe a student&apos;s potential should never be limited by their college,
              background or access to the right guidance.
            </p>
            <p>
              Prepyatra is built around a simple belief: preparation should be structured,
              progress should be visible, and learning should feel achievable. My vision is to
              create a platform where students can learn, practise, track their growth and
              prepare for opportunities with greater confidence.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-(--pri) text-black text-sm font-semibold hover:opacity-95 transition-opacity"
              >
                Connect with Sushil <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://codewithsushil-portfolio.vercel.app/"
                target="_blank"
                rel="noreferrer"
                aria-label="Portfolio"
                title="Portfolio"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-(--line) bg-(--bg) text-xs font-medium text-(--ink) hover:border-(--pri) transition-colors"
              >
                <Globe className="w-4 h-4 text-(--pri-t)" />
                Portfolio
              </a>
              <a
                href="https://www.linkedin.com/in/codewithsushil/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-(--line) bg-(--bg) text-xs font-medium text-(--ink) hover:border-(--pri) transition-colors"
              >
                <svg className="w-4 h-4 text-(--pri-t)" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                LinkedIn
              </a>
              <a
                href="https://github.com/CodewithsushilOfficial"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-(--line) bg-(--bg) text-xs font-medium text-(--ink) hover:border-(--pri) transition-colors"
              >
                <svg className="w-4 h-4 text-(--pri-t)" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                </svg>
                GitHub
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--line)] bg-[var(--panel)] py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <Users className="w-6 h-6 text-[var(--pri-t)] mx-auto" />
          <h2 className="font-display font-bold text-2xl text-[var(--ink)]">
            Your Journey Is Personal. But You Don&apos;t Have to Walk It Alone.
          </h2>
          <p className="text-sm text-[var(--mute)]">
            Connect with the Prepyatra learning community.
          </p>
          <div className="flex justify-center gap-4 text-sm font-medium text-[var(--pri-t)]">
            <Link href="/about" className="hover:underline">LinkedIn</Link>
            <Link href="/about" className="hover:underline">Instagram</Link>
            <Link href="/about" className="hover:underline">YouTube</Link>
          </div>
        </div>
      </section>
    </>
  );
}
