'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  LogOut,
  ExternalLink,
  UserCog,
  ChevronDown,
} from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminBreadcrumbs from '@/components/admin/AdminBreadcrumbs';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { ToastProvider } from '@/components/shared/feedback/ToastProvider';

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('prepyatra_admin_sidebar_collapsed');
      if (saved === 'true') setSidebarCollapsed(true);
    } catch {
      // Ignore storage errors
    }
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});
  }, []);

  function toggleSidebarCollapse() {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('prepyatra_admin_sidebar_collapsed', String(next));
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

  function handleSearch(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/admin/questions?search=${encodeURIComponent(q)}`);
  }

  return (
    <ToastProvider>
      <div className="min-h-screen flex bg-(--bg) text-(--ink) overflow-x-hidden">
        <AdminSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          collapsed={sidebarCollapsed}
          userRole={user?.role || 'ADMIN'}
          userPermissions={user?.permissions || []}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-(--line) bg-(--panel)/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-lg border border-[#27272A] text-[#A1A1AA] hover:text-white"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleSidebarCollapse}
              aria-label="Toggle sidebar"
              className="hidden lg:inline-flex p-1.5 rounded-lg border border-[#27272A] text-[#A1A1AA] hover:text-white hover:border-[#3F3F46] transition-colors"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <AdminBreadcrumbs />
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleSearch} className="hidden sm:flex items-center relative">
              <Search className="h-3.5 w-3.5 text-[#A1A1AA] absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions..."
                className="h-8 w-48 lg:w-64 rounded-lg border border-[#27272A] bg-[#0D0D0D] pl-8 pr-3 text-xs text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#22C55E]"
              />
            </form>

            <Link
              href="/admin/import/history"
              className="p-2 rounded-lg border border-[#27272A] bg-[#0D0D0D] text-[#A1A1AA] hover:text-white hover:border-[#3F3F46] transition-colors relative"
              title="Notifications & Import History"
            >
              <Bell className="h-3.5 w-3.5" />
            </Link>

            <Link
              href="/dashboard"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#0D0D0D] px-3 py-1.5 text-xs font-medium text-white hover:border-[#22C55E] transition-colors"
            >
              Student View <ExternalLink className="h-3 w-3 text-[#22C55E]" />
            </Link>

            <ThemeToggle />

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#27272A] bg-[#0D0D0D] px-2.5 py-1.5 text-xs font-medium text-white hover:border-[#3F3F46] transition-colors"
              >
                <span className="h-5 w-5 rounded-full bg-[#22C55E]/20 text-[#22C55E] flex items-center justify-center font-bold text-[10px]">
                  {(user?.name || 'A')[0].toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-25 truncate">
                  {user?.name || 'Admin'}
                </span>
                <ChevronDown className="h-3 w-3 text-[#A1A1AA]" />
              </button>

              {profileMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-[#27272A] bg-[#111111] shadow-xl py-1.5 z-50"
                  onMouseLeave={() => setProfileMenuOpen(false)}
                >
                  <div className="px-3 py-2 border-b border-[#27272A]">
                    <p className="text-xs font-semibold text-white truncate">
                      {user?.name || 'Administrator'}
                    </p>
                    <p className="text-[11px] text-[#A1A1AA] truncate">{user?.email || ''}</p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#22C55E]/15 text-[#22C55E]">
                      {user?.role || 'ADMIN'}
                    </span>
                  </div>
                  <Link
                    href="/admin/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#1A1A1D]"
                  >
                    <UserCog className="h-3.5 w-3.5" />
                    Admin Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-[#1A1A1D]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 lg:p-10 w-full text-sm">
          {children}
        </main>
      </div>
    </div>
    </ToastProvider>
  );
}
