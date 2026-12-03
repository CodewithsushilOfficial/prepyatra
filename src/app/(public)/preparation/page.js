import Link from 'next/link';
import prisma from '@/lib/prisma';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import {
  FileSpreadsheet,
  Building2,
  GitBranch,
  DollarSign,
  Database,
  Network,
  PlaySquare,
  BookOpen,
  Cpu,
  Briefcase,
  MessageSquareCode,
  Users,
  Mail,
  StickyNote,
  FileText,
  ArrowRight,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PreparationPage() {
  const [
    sheetsCount,
    companiesCount,
    patternsCount,
    packagesCount,
    playlistsCount,
    subjectsCount,
    rolesCount,
    interviewCount,
    hrCount,
    emailCount,
    notesCount,
    resumeCount,
  ] = await Promise.all([
    prisma.sheet.count({ where: { status: 'PUBLISHED' } }),
    prisma.company.count({ where: { status: 'PUBLISHED' } }),
    prisma.pattern.count({ where: { status: 'PUBLISHED' } }),
    prisma.packageTier.count({ where: { status: 'PUBLISHED' } }),
    prisma.playlist.count({ where: { status: 'PUBLISHED' } }),
    prisma.subject.count({ where: { status: 'PUBLISHED' } }),
    prisma.role.count({ where: { status: 'PUBLISHED' } }),
    prisma.interviewQuestion.count({ where: { status: 'PUBLISHED' } }),
    prisma.hrQuestion.count({ where: { status: 'PUBLISHED' } }),
    prisma.emailTemplate.count({ where: { status: 'PUBLISHED' } }),
    prisma.note.count({ where: { status: 'PUBLISHED' } }),
    prisma.resumeTemplate.count({ where: { status: 'PUBLISHED' } }),
  ]);

  const sections = [
    {
      title: 'Sheets',
      description: 'Structured problem sets and topic-wise practice sheets.',
      items: [
        {
          title: 'DSA Sheets',
          description: 'Curated DSA sheets with topics, subtopics, and progress tracking.',
          href: '/dashboard/dsa-sheets',
          count: sheetsCount,
          unit: 'sheets',
          icon: FileSpreadsheet,
        },
        {
          title: 'Company Wise DSA',
          description: 'Frequently asked coding problems grouped by top tech companies.',
          href: '/dashboard/company-wise-dsa',
          count: companiesCount,
          unit: 'companies',
          icon: Building2,
        },
        {
          title: '20 DSA Patterns',
          description: 'Master recurring problem-solving patterns for coding interviews.',
          href: '/dashboard/patterns',
          count: patternsCount,
          unit: 'patterns',
          icon: GitBranch,
        },
        {
          title: 'Package Wise DSA',
          description: 'Preparation tracks tailored to target compensation tiers.',
          href: '/dashboard/package-wise-dsa',
          count: packagesCount,
          unit: 'tracks',
          icon: DollarSign,
        },
        {
          title: 'SQL Sheet',
          description: 'Practice SQL queries, joins, window functions, and aggregations.',
          href: '/dashboard/sql-sheet',
          count: null,
          unit: null,
          icon: Database,
        },
        {
          title: 'System Design Sheet',
          description: 'High-level and low-level system design concepts and architectures.',
          href: '/dashboard/system-design',
          count: null,
          unit: null,
          icon: Network,
        },
      ],
    },
    {
      title: 'Start Learning',
      description: 'Video playlists and core computer science fundamentals.',
      items: [
        {
          title: 'DSA Playlists',
          description: 'Structured video playlists from top educators.',
          href: '/dashboard/dsa-playlists',
          count: playlistsCount,
          unit: 'playlists',
          icon: PlaySquare,
        },
        {
          title: 'Core Subjects',
          description: 'OS, DBMS, Computer Networks, and OOPs chapters and notes.',
          href: '/dashboard/core-subjects',
          count: subjectsCount,
          unit: 'subjects',
          icon: BookOpen,
        },
        {
          title: 'System Design Playlists',
          description: 'Scalability, distributed systems, and architecture video series.',
          href: '/dashboard/system-design-playlists',
          count: null,
          unit: null,
          icon: Cpu,
        },
      ],
    },
    {
      title: 'Resources',
      description: 'Interview prep, templates, notes, and career toolkits.',
      items: [
        {
          title: 'Role Wise',
          description: 'Targeted preparation roadmaps by engineering role.',
          href: '/dashboard/role-wise',
          count: rolesCount,
          unit: 'roles',
          icon: Briefcase,
        },
        {
          title: 'Interview Questions',
          description: 'Technical Q&A across frontend, backend, and full-stack.',
          href: '/dashboard/interview-questions',
          count: interviewCount,
          unit: 'questions',
          icon: MessageSquareCode,
        },
        {
          title: 'HR Questions',
          description: 'Behavioral and HR interview questions with suggested answers.',
          href: '/dashboard/hr-questions',
          count: hrCount,
          unit: 'questions',
          icon: Users,
        },
        {
          title: 'Cold Email Templates',
          description: 'Ready-to-use outreach templates for referrals and recruiters.',
          href: '/dashboard/cold-email-templates',
          count: emailCount,
          unit: 'templates',
          icon: Mail,
        },
        {
          title: 'Cool Notes',
          description: 'Concise revision notes and cheat sheets.',
          href: '/dashboard/notes',
          count: notesCount,
          unit: 'notes',
          icon: StickyNote,
        },
        {
          title: 'Resume Templates',
          description: 'ATS-friendly resume templates and formatting guides.',
          href: '/dashboard/resume-templates',
          count: resumeCount,
          unit: 'templates',
          icon: FileText,
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-(--bg) text-(--ink)">
      <Navbar />

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-12 space-y-12">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-(--pri)/30 bg-(--pri)/10 px-3 py-1 text-xs font-semibold text-(--pri-t)">
            Preparation Hub
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-(--ink) mt-3">
            Everything you need to crack your next tech interview
          </h1>
          <p className="text-sm sm:text-base text-(--mute) mt-3">
            Explore published DSA sheets, company-wise questions, core subjects, and career resources.
          </p>
        </div>

        <div className="space-y-10">
          {sections.map((section) => (
            <section key={section.title} className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-(--ink)">{section.title}</h2>
                <p className="text-xs sm:text-sm text-(--mute) mt-0.5">{section.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group rounded-2xl border border-(--line) bg-(--panel) p-5 hover:border-(--pri) transition-colors flex flex-col justify-between gap-4 shadow-xs"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-3">
                          <div className="h-10 w-10 rounded-xl bg-(--bg-secondary) flex items-center justify-center">
                            <Icon className="h-5 w-5 text-(--pri)" />
                          </div>
                          {item.count !== null && (
                            <span className="rounded-full bg-(--bg-secondary) px-2.5 py-0.5 text-[11px] font-semibold text-(--mute)">
                              {item.count} {item.unit}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-base font-bold text-(--ink) group-hover:text-(--pri-t) transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs text-(--mute) mt-1.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-semibold text-(--pri-t)">
                        <span>Explore</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
