import Link from 'next/link';
import { ArrowRight, Code2, Building2, Layers, Briefcase, Database, Network, PlayCircle, BookOpen, Trophy, Users, MessageSquareCode, Mail, StickyNote, FileText, Award } from 'lucide-react';

const FEATURES = [
  { title: 'DSA Sheets', desc: 'Curated sheets from Striver, Love Babbar, Shradha Didi, Rohit Negi, Arsh Goyal, Fraz & NeetCode.', href: '/dashboard/dsa-sheets', icon: Code2 },
  { title: 'Company Wise DSA', desc: '55+ top tech & fintech companies with real interview questions and frequency tags.', href: '/dashboard/company-wise-dsa', icon: Building2 },
  { title: '20 DSA Patterns', desc: '180 pattern-based problems across Sliding Window, Two Pointers, DP, Trees, Graphs & more.', href: '/dashboard/patterns', icon: Layers },
  { title: 'Package Wise DSA', desc: 'Targeted problem sets from 3–5 LPA up to 60+ LPA compensation tiers.', href: '/dashboard/package-wise-dsa', icon: Briefcase },
  { title: 'SQL Sheet', desc: 'Top 110 most asked SQL interview queries with solutions.', href: '/dashboard/sql-sheet', icon: Database },
  { title: 'System Design Sheet', desc: 'Top 32 HLD & LLD problems with articles, videos, and company tags.', href: '/dashboard/system-design', icon: Network },
  { title: 'DSA Playlists', desc: 'Structured video playlists from top educators.', href: '/dashboard/dsa-playlists', icon: PlayCircle },
  { title: 'Core Subjects', desc: 'DBMS, Operating Systems, and OOPs interview playlists.', href: '/dashboard/core-subjects', icon: BookOpen },
  { title: 'System Design Playlists', desc: 'HLD & LLD deep-dive video series.', href: '/dashboard/system-design-playlists', icon: PlayCircle },
  { title: 'Aptitude Arena', desc: '27 technical topics, 81 timed mock tests, and 2,430+ MCQs with instant grading & review.', href: '/dashboard/aptitude', icon: Trophy },
  { title: 'Role Wise Roadmaps', desc: 'Role-specific preparation tracks for Frontend, Backend, Full-Stack, Data & DevOps.', href: '/dashboard/role-wise', icon: Users },
  { title: 'Interview Questions', desc: 'Most asked technical interview questions by topic and company.', href: '/dashboard/interview-questions', icon: MessageSquareCode },
  { title: 'HR Questions', desc: 'Behavioral and HR interview questions with structured answer guides.', href: '/dashboard/hr-questions', icon: Users },
  { title: 'Cold Email Templates', desc: 'Proven referral and recruiter outreach templates.', href: '/dashboard/cold-email-templates', icon: Mail },
  { title: 'Cool Notes', desc: 'Concise revision notes for last-minute interview prep.', href: '/dashboard/notes', icon: StickyNote },
  { title: 'Resume Templates', desc: 'ATS-friendly resume templates ready to preview and download.', href: '/dashboard/resume-templates', icon: FileText },
  { title: 'Student Leaderboard', desc: 'Compete with peers, earn XP, maintain daily streaks, and climb the rankings.', href: '/leaderboard', icon: Award },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#F5F5F5] py-16 px-6">
      <div className="max-w-[1320px] mx-auto space-y-12">
        <div className="max-w-2xl space-y-3">
          <h1 className="text-4xl font-bold tracking-tight">Everything You Need to Get Placed</h1>
          <p className="text-[#A1A1AA] text-base">
            Explore all 17 integrated preparation modules inside PrepYatra — built on a single real-time PostgreSQL platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Link
                key={f.title}
                href={f.href}
                className="group rounded-[15px] bg-[#101010] hover:bg-[#151515] border border-[#26282E] hover:border-[#3A3D45] p-6 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-[#16171B] border border-[#26282E] flex items-center justify-center text-orange-500">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-semibold text-[#F5F5F5]">{f.title}</h2>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed">{f.desc}</p>
                </div>
                <span className="text-xs font-medium text-[#A1A1AA] group-hover:text-[#F5F5F5] inline-flex items-center gap-1">
                  Open Module <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
