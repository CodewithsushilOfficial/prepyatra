'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  User,
  Settings,
  LogOut,
} from 'lucide-react';
import Logo from '@/components/ui/Logo';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/preparation', label: 'Preparation' },
  { href: '/resources', label: 'Resources' },
  { href: '/dashboard/leaderboard', label: 'Leaderboard' },
  { href: '/about', label: 'About' },
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'U';
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [authState, setAuthState] = useState({ loading: true, user: null });
  const dropdownRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (active) {
          setAuthState({ loading: false, user: data?.user || null });
        }
      })
      .catch(() => {
        if (active) setAuthState({ loading: false, user: null });
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    setDropdownOpen(false);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  async function handleLogout() {
    setDropdownOpen(false);
    setOpen(false);
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthState({ loading: false, user: null });
    router.push('/');
    router.refresh();
  }

  const user = authState.user;
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const dashboardHref = isAdmin ? '/admin' : '/dashboard';
  const profileHref = isAdmin ? '/admin/profile' : '/dashboard/profile';
  const settingsHref = isAdmin ? '/admin/settings' : '/dashboard/settings';

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <nav className="mx-auto max-w-6xl rounded-full border border-(--line) bg-(--panel)/90 backdrop-blur-md px-5 py-2.5 flex items-center justify-between gap-4 shadow-xs">
        <Logo />

        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? 'text-(--ink) font-semibold'
                    : 'text-(--mute) hover:text-(--ink)'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-2.5">
          {authState.loading ? (
            <div className="h-9 w-28 rounded-full bg-(--bg-secondary) animate-pulse" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 rounded-full border border-(--line) bg-(--panel) pl-1.5 pr-3 py-1 text-sm font-medium text-(--ink) hover:border-(--pri) transition-colors"
              >
                <span className="h-7 w-7 rounded-full bg-(--pri)/15 text-(--pri-t) flex items-center justify-center text-xs font-bold">
                  {getInitials(user.name)}
                </span>
                <span className="max-w-28 truncate text-xs font-semibold">
                  {user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-(--mute)" />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-(--line) bg-(--panel) p-2 shadow-xl z-50"
                >
                  <div className="px-3 py-2.5 border-b border-(--line) mb-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-(--ink) truncate">{user.name}</p>
                      <span className="rounded-full bg-(--pri)/15 px-2 py-0.5 text-[10px] font-bold text-(--pri-t)">
                        {user.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-(--mute) truncate mt-0.5">{user.email}</p>
                  </div>

                  <Link
                    href={dashboardHref}
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-(--ink) hover:bg-(--bg-secondary) transition-colors"
                  >
                    <LayoutDashboard className="h-4 w-4 text-(--pri)" />
                    My Dashboard
                  </Link>
                  <Link
                    href={profileHref}
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-(--ink) hover:bg-(--bg-secondary) transition-colors"
                  >
                    <User className="h-4 w-4 text-(--mute)" />
                    My Profile
                  </Link>
                  <Link
                    href={settingsHref}
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-(--ink) hover:bg-(--bg-secondary) transition-colors"
                  >
                    <Settings className="h-4 w-4 text-(--mute)" />
                    Account Settings
                  </Link>

                  <div className="my-1 border-t border-(--line)" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-(--danger) hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold text-(--ink) hover:text-(--pri-t) px-3 py-2 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-(--pri) hover:bg-(--pri-hover) text-black font-semibold text-sm px-4 py-2 transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-lg border border-(--line) text-(--ink)"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden mx-auto max-w-6xl mt-2 rounded-2xl border border-(--line) bg-(--panel) p-4 space-y-2 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-(--mute) hover:text-(--ink) hover:bg-(--bg-secondary)"
            >
              {link.label}
            </Link>
          ))}

          <div className="pt-2 border-t border-(--line)">
            {user ? (
              <div className="space-y-1">
                <div className="px-3 py-2">
                  <p className="text-xs font-bold text-(--ink)">{user.name}</p>
                  <p className="text-[11px] text-(--mute)">{user.email}</p>
                </div>
                <Link
                  href={dashboardHref}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-(--ink) hover:bg-(--bg-secondary)"
                >
                  <LayoutDashboard className="h-4 w-4 text-(--pri)" />
                  My Dashboard
                </Link>
                <Link
                  href={profileHref}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-(--ink) hover:bg-(--bg-secondary)"
                >
                  <User className="h-4 w-4 text-(--mute)" />
                  My Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-(--danger) hover:bg-red-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center rounded-lg border border-(--line) px-4 py-2 text-sm font-semibold text-(--ink)"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center rounded-lg bg-(--pri) px-4 py-2 text-sm font-semibold text-black"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
