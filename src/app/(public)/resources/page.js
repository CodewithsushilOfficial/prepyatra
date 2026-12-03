import Link from 'next/link';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';

const resources = [
  { title: 'Role Wise Roadmaps', desc: 'Frontend, Backend, Full Stack, SDE, Data Analyst, DevOps.', href: '/dashboard/role-wise' },
  { title: 'Interview Questions', desc: 'Company-specific and topic-wise technical Q&A.', href: '/dashboard/interview-questions' },
  { title: 'HR Questions', desc: 'Behavioral questions with suggested answers and tips.', href: '/dashboard/hr-questions' },
  { title: 'Cold Email Templates', desc: 'Ready-to-use referral and outreach templates.', href: '/dashboard/cold-email-templates' },
  { title: 'Cool Notes', desc: 'Concise revision notes and cheat sheets.', href: '/dashboard/notes' },
  { title: 'Resume Templates', desc: 'ATS-friendly resume templates for tech roles.', href: '/dashboard/resume-templates' },
];

export default function PublicResourcesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <main className="flex-1 mx-auto max-w-6xl px-6 py-16 w-full">
        <h1 className="font-display text-3xl font-extrabold">
          Interview <span className="text-[var(--pri)]">Resources</span>
        </h1>
        <p className="mt-2 text-sm text-[var(--mute)]">
          Everything beyond coding: roadmaps, HR prep, cold emails, notes, and resumes.
        </p>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((r) => (
            <Link
              key={r.title}
              href={r.href}
              className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 hover:border-[var(--pri)] transition-colors"
            >
              <h2 className="font-display text-lg font-bold">{r.title}</h2>
              <p className="mt-2 text-sm text-[var(--mute)]">{r.desc}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
