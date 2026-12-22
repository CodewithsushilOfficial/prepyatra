'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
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
  BrainCircuit,
  Bookmark,
  TrendingUp,
  Trophy,
  History,
  User,
  Settings,
  LogOut,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import Logo from '@/components/ui/Logo';

const groups = [
  {
    label: 'OVERVIEW',
    items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'SHEETS',
    items: [
      { href: '/dashboard/dsa-sheets', label: 'DSA Sheets', icon: FileSpreadsheet },
      { href: '/dashboard/company-wise-dsa', label: 'Company Wise DSA', icon: Building2 },
      { href: '/dashboard/patterns', label: '20 DSA Patterns', icon: GitBranch },
      { href: '/dashboard/package-wise-dsa', label: 'Package Wise DSA', icon: DollarSign },
      { href: '/dashboard/sql-sheet', label: 'SQL Sheet', icon: Database },
      { href: '/dashboard/system-design', label: 'System Design Sheet', icon: Network },
    ],
  },
  {
    label: 'START LEARNING',
    items: [
      { href: '/dashboard/dsa-playlists', label: 'DSA Playlists', icon: PlaySquare },
      { href: '/dashboard/core-subjects', label: 'Core Subjects', icon: BookOpen },
      { href: '/dashboard/system-design-playlists', label: 'System Design Playlists', icon: Cpu },
    ],
  },
  {
    label: 'RESOURCES',
    items: [
      { href: '/dashboard/aptitude', label: 'Aptitude Arena', icon: BrainCircuit },
      { href: '/dashboard/role-wise', label: 'Role Wise', icon: Briefcase },
      { href: '/dashboard/interview-questions', label: 'Interview Questions', icon: MessageSquareCode },
      { href: '/dashboard/hr-questions', label: 'HR Questions', icon: Users },
      { href: '/dashboard/cold-email-templates', label: 'Cold Email Templates', icon: Mail },
      { href: '/dashboard/notes', label: 'Notes', icon: StickyNote },
      { href: '/dashboard/resume-templates', label: 'Resume Templates', icon: FileText },
    ],
  },
  {
    label: 'MY LEARNING',
    items: [
      { href: '/dashboard/my-progress', label: 'My Progress', icon: TrendingUp },
      { href: '/dashboard/leaderboard', label: 'Leaderboard', icon: Trophy },
      { href: '/dashboard/bookmarks', label: 'Bookmarks', icon: Bookmark },
      { href: '/dashboard/activity', label: 'Activity History', icon: History },
    ],
  },
  {
    label: 'ACCOUNT',
    items: [
      { href: '/dashboard/profile', label: 'My Profile', icon: User },
      { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function StudentSidebar({ open, onClose, collapsed = false, onToggleCollapse }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const content = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <aside
        className={`flex flex-col h-full border-r border-(--line) bg-(--panel) transition-all duration-200 ${
          isCollapsed ? 'w-17' : 'w-64'
        }`}
      >
        <div className="h-14 px-3.5 flex items-center justify-between border-b border-(--line) shrink-0">
          {isCollapsed ? (
            <Link
              href="/dashboard"
              className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand)] text-white font-display font-extrabold text-sm"
              title="PrepYatra Dashboard"
            >
              P
            </Link>
          ) : (
            <Logo href="/dashboard" size="sm" subtitle="Student" />
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-(--mute) hover:text-(--ink)"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            onToggleCollapse && !isCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="hidden lg:inline-flex p-1.5 rounded-lg text-(--mute) hover:text-(--ink) hover:bg-(--bg-secondary) transition-colors"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
          {groups.map((group, idx) => (
            <div key={idx}>
              {group.label && !isCollapsed && (
                <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-(--mute)">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === '/dashboard'
                      ? pathname === '/dashboard'
                      : pathname === item.href || pathname.startsWith(item.href + '/');

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={isMobile ? onClose : undefined}
                        title={isCollapsed ? item.label : undefined}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          isCollapsed ? 'justify-center' : ''
                        } ${
                          active
                            ? 'bg-(--pri) text-black font-semibold'
                            : 'text-(--mute) hover:text-(--ink) hover:bg-(--bg-secondary)'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-2.5 border-t border-(--line) space-y-1 shrink-0">
          {isCollapsed && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="w-full flex items-center justify-center rounded-lg py-2 text-(--mute) hover:text-(--ink) hover:bg-(--bg-secondary) transition-colors"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? 'Logout' : undefined}
            className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-(--mute) hover:text-red-400 hover:bg-red-500/10 transition-colors ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    );
  };

  return (
    <>
      <div className="hidden lg:block shrink-0 sticky top-0 h-screen">{content(false)}</div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
          <div className="relative z-10 h-full">{content(true)}</div>
        </div>
      )}
    </>
  );
}
