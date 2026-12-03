'use client';

import { useEffect, useState } from 'react';
import { Shield, Mail, User } from 'lucide-react';

export default function AdminProfilePage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Admin Profile</h1>
        <p className="text-sm text-[#A1A1AA] mt-1">
          View your current administrator account and role permissions.
        </p>
      </div>

      <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-[#22C55E]/20 text-[#22C55E] flex items-center justify-center text-lg font-bold">
            {(user?.name || 'A')[0].toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{user?.name || 'Loading...'}</h2>
            <p className="text-xs text-[#A1A1AA] flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" /> {user?.email || '—'}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#27272A] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg border border-[#27272A] bg-[#111111] p-3">
            <span className="text-[#A1A1AA] flex items-center gap-1.5 mb-1">
              <Shield className="h-3.5 w-3.5 text-[#22C55E]" /> Role
            </span>
            <span className="font-semibold text-white">{user?.role || 'ADMIN'}</span>
          </div>
          <div className="rounded-lg border border-[#27272A] bg-[#111111] p-3">
            <span className="text-[#A1A1AA] flex items-center gap-1.5 mb-1">
              <User className="h-3.5 w-3.5 text-[#22C55E]" /> Account Status
            </span>
            <span className="font-semibold text-[#22C55E]">{user?.status || 'ACTIVE'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
