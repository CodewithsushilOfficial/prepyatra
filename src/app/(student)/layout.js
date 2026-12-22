'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Menu, LogOut, User, ChevronRight } from 'lucide-react';
import StudentSidebar from '@/components/student/StudentSidebar';
import ProfileCompletionModal from '@/components/student/ProfileCompletionModal';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { ToastProvider } from '@/components/shared/feedback/ToastProvider';

const LABELS = {
  'dsa-sheets': 'DSA Sheets',
  'company-wise-dsa': 'Company Wise DSA',
  patterns: '20 DSA Patterns',
  'package-wise-dsa': 'Package Wise DSA',
  'sql-sheet': 'SQL Sheet',
  'system-design': 'System Design',
  'dsa-playlists': 'DSA Playlists',
  'core-subjects': 'Core Subjects',
  'system-design-playlists': 'System Design Playlists',
  'role-wise': 'Role Wise',
  'interview-questions': 'Interview Questions',
  'hr-questions': 'HR Questions',
  'cold-email-templates': 'Cold Email Templates',
  notes: 'Notes',
  'resume-templates': 'Resume Templates',
  'my-progress': 'My Progress',
  leaderboard: 'Leaderboard',
  aptitude: 'Aptitude Arena',
  bookmarks: 'Bookmarks',
  activity: 'Activity History',
  revision: 'Revision List',
  profile: 'My Profile',
  settings: 'Settings',
};

export default function StudentLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean).slice(1);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('prepyatra_sidebar_collapsed');
      if (saved === 'true') setCollapsed(true);
    } catch {
      // Ignore storage errors
    }
  }, []);

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('prepyatra_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <ToastProvider>
      <div className="min-h-screen flex bg-(--bg) text-(--ink) overflow-x-clip">
        <ProfileCompletionModal />
        <StudentSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-(--line) bg-(--panel) px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="lg:hidden p-2 rounded-lg border border-(--line) text-(--ink)"
              >
                <Menu className="h-4 w-4" />
              </button>
              <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-(--mute) truncate">
                <Link href="/dashboard" className="hover:text-(--ink) transition-colors">
                  Preparation
                </Link>
                {segments.length === 0 && (
                  <span className="flex items-center gap-1.5">
                    <ChevronRight className="h-3.5 w-3.5" />
                    <span className="text-(--ink) font-medium">Dashboard</span>
                  </span>
                )}
                {segments.map((seg, idx) => {
                  const href = '/dashboard/' + segments.slice(0, idx + 1).join('/');
                  const isLast = idx === segments.length - 1;
                  const label =
                    LABELS[seg] ||
                    seg
                      .split('-')
                      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                      .join(' ');
                  return (
                    <span key={href} className="flex items-center gap-1.5">
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                      {isLast ? (
                        <span className="text-(--ink) font-medium truncate max-w-55">{label}</span>
                      ) : (
                        <Link href={href} className="hover:text-(--ink) transition-colors">
                          {label}
                        </Link>
                      )}
                    </span>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <ThemeToggle />
              <Link
                href="/dashboard/profile"
                className="inline-flex items-center gap-1.5 rounded-lg border border-(--line) px-3 py-1.5 text-xs font-medium text-(--ink) hover:border-(--pri) transition-colors"
              >
                <User className="h-3.5 w-3.5 text-(--pri)" />
                <span className="hidden sm:inline">Profile</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1.5 rounded-lg border border-(--line) px-3 py-1.5 text-xs font-medium text-(--mute) hover:text-red-400 hover:border-red-500/40 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-[1440px] w-full mx-auto text-sm">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
