'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';

const FAQS = [
  { q: 'What is Prepyatra?', a: 'Prepyatra is a free placement-preparation platform for CSE students combining DSA sheets, Core CS notes, SQL, system design, and progress tracking.' },
  { q: 'Is Prepyatra suitable for beginners?', a: 'Yes. Sheets and notes are structured from fundamentals to advanced interview problems.' },
  { q: 'Do I need prior coding experience?', a: 'Basic familiarity with any programming language helps, and our Core CS and beginner tracks guide you step by step.' },
  { q: 'What can I practise on Prepyatra?', a: 'You can practise DSA sheets, DSA patterns, company-wise questions, SQL, system design, and Core CS quizzes.' },
  { q: 'Can I track my preparation progress?', a: 'Yes. Your dashboard tracks total solved, current and longest streaks, revise count, and difficulty breakdown.' },
  { q: 'Can I save personal notes?', a: 'Yes. Every question supports private per-question notes and bookmarks.' },
  { q: 'Does Prepyatra provide interview resources?', a: 'Yes. You get technical interview Q&A, HR STAR frameworks, and resume templates.' },
  { q: 'Is Prepyatra free?', a: 'Yes. Prepyatra is free for students.' },
];

export function FaqAndCtaSection() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      <section className="py-16 max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-center text-[var(--ink)]">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-semibold text-[var(--ink)]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[var(--mute)] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[var(--mute)]">{item.a}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[var(--pri)] text-black py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl">
            Your Dream Career Is Worth Preparing For.
          </h2>
          <p className="text-sm sm:text-base opacity-85">
            Don&apos;t wait for the perfect time, the perfect college or the perfect opportunity.
            Your placement journey begins with one small step.
          </p>
          <div className="pt-1 flex flex-col items-center gap-3">
            <Link
              href="/login"
              className="min-h-[44px] px-6 py-3 rounded-lg bg-[var(--panel)] text-[var(--ink)] font-semibold text-sm inline-flex items-center gap-2 hover:opacity-95"
            >
              Start Your Prepyatra Today <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/login" className="text-xs font-medium opacity-90 hover:underline">
              Learn, Practise, Track, Grow
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
