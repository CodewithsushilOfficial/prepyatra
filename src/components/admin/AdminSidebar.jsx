'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  Activity,
  Layers,
  FolderTree,
  FileSpreadsheet,
  Building2,
  GitBranch,
  Package,
  Database,
  Cpu,
  Network,
  ListTree,
  BookOpen,
  FileText,
  HelpCircle,
  PlusCircle,
  Upload,
  History,
  Copy,
  Archive,
  PlaySquare,
  GraduationCap,
  Bookmark,
  Briefcase,
  MessageSquare,
  UserCheck,
  Mail,
  StickyNote,
  FileBadge,
  Users,
  Shield,
  Globe,
  Layout,
  Navigation,
  Star,
  Megaphone,
  FileClock,
  Image as ImageIcon,
  Settings,
  UserCog,
  ChevronDown,
  ChevronRight,
  X,
} from 'lucide-react';
import Logo from '@/components/ui/Logo';

const ADMIN_GROUPS = [
  {
    id: 'dashboard',
    label: 'DASHBOARD',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard.view' },
    ],
  },
  {
    id: 'sheets',
    label: 'SHEETS',
    items: [
      { href: '/admin/sheets', label: 'DSA Sheets', icon: FileSpreadsheet, permission: 'sheets.manage' },
      { href: '/admin/companies', label: 'Company Wise DSA', icon: Building2, permission: 'companies.manage' },
      { href: '/admin/patterns', label: '20 DSA Patterns', icon: GitBranch, permission: 'patterns.manage' },
      { href: '/admin/packages', label: 'Package Wise DSA', icon: Package, permission: 'packages.manage' },
      { href: '/admin/sheets?type=sql', label: 'SQL Sheet', icon: Database, permission: 'sheets.manage' },
      { href: '/admin/sheets?type=system-design', label: 'System Design Sheet', icon: Cpu, permission: 'sheets.manage' },
    ],
  },
  {
    id: 'learning',
    label: 'START LEARNING',
    items: [
      { href: '/admin/playlists', label: 'DSA Playlists', icon: PlaySquare, permission: 'playlists.manage' },
      { href: '/admin/subjects', label: 'Core Subjects', icon: GraduationCap, permission: 'playlists.manage' },
      { href: '/admin/playlists?type=system-design', label: 'System Design Playlists', icon: Cpu, permission: 'playlists.manage' },
    ],
  },
  {
    id: 'resources',
    label: 'RESOURCES',
    items: [
      { href: '/admin/resources/roles', label: 'Role Wise', icon: Briefcase, permission: 'resources.manage' },
      { href: '/admin/resources/interview-questions', label: 'Interview Questions', icon: MessageSquare, permission: 'resources.manage' },
      { href: '/admin/resources/hr-questions', label: 'HR Questions', icon: UserCheck, permission: 'resources.manage' },
      { href: '/admin/resources/email-templates', label: 'Cold Email Templates', icon: Mail, permission: 'resources.manage' },
      { href: '/admin/resources/notes', label: 'Cool Notes', icon: StickyNote, permission: 'resources.manage' },
      { href: '/admin/resources/resume-templates', label: 'Resume Templates', icon: FileBadge, permission: 'resources.manage' },
      { href: '/admin/aptitude-arena', label: 'Aptitude Arena', icon: FileBadge, permission: 'resources.manage' },
    ],
  },
];

export default function AdminSidebar({ open, onClose, collapsed = false, userPermissions = [], userRole = 'ADMIN' }) {
  const pathname = usePathname();
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [currentSearch, setCurrentSearch] = useState('');

  useEffect(() => {
    setCurrentSearch(window.location.search.replace(/^\?/, ''));
  }, [pathname]);

  const toggleGroup = (groupId) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const canSee = (permission) => {
    if (userRole === 'SUPER_ADMIN') return true;
    if (!permission) return true;
    if (!userPermissions || userPermissions.length === 0) return true;
    return userPermissions.includes(permission);
  };

  const sidebarContent = (
    <aside
      className={`flex flex-col h-full lg:sticky lg:top-0 lg:h-screen border-r border-(--line) bg-(--panel) transition-all duration-200 ${
        collapsed ? 'w-17' : 'w-72'
      }`}
    >
      <div className="h-14 px-3.5 flex items-center justify-between border-b border-(--line) shrink-0">
        {!collapsed ? (
          <Logo href="/admin/dashboard" size="sm" subtitle="Control Center" />
        ) : (
          <Link
            href="/admin/dashboard"
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-[#22C55E] text-black font-bold text-sm"
            title="PrepYatra Control Center"
          >
            PY
          </Link>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-[#A1A1AA] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-4 scrollbar-thin">
        {ADMIN_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) => canSee(item.permission));
          if (visibleItems.length === 0) return null;

          const isGroupCollapsed = !!collapsedGroups[group.id];

          return (
            <div key={group.id}>
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors"
                >
                  <span>{group.label}</span>
                  {isGroupCollapsed ? (
                    <ChevronRight className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              )}

              {(!isGroupCollapsed || collapsed) && (
                <ul className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const [baseHref, query] = item.href.split('?');
                    const active = query
                      ? pathname === baseHref && currentSearch === query
                      : (pathname === baseHref && !currentSearch) ||
                        (baseHref !== '/admin/dashboard' &&
                          baseHref !== '/admin/questions' &&
                          baseHref !== '/admin/website' &&
                          baseHref !== '/admin/users' &&
                          pathname.startsWith(`${baseHref}/`));

                    return (
                      <li key={item.href + item.label}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          title={collapsed ? item.label : undefined}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                            active
                              ? 'bg-[#22C55E] text-black font-semibold'
                              : 'text-[#A1A1AA] hover:text-white hover:bg-[#1A1A1D]'
                          } ${collapsed ? 'justify-center px-2' : ''}`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block shrink-0 sticky top-0 h-screen">{sidebarContent}</div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
