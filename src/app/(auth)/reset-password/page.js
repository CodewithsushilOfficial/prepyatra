'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Lock, CheckCircle2 } from 'lucide-react';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setDone(true);
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#F5F5F5] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-[15px] border border-[#26282E] bg-[#101010] p-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold">Reset Password</h1>
          <p className="text-xs text-[#A1A1AA] mt-1">Enter your new password below.</p>
        </div>

        {done ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Your password has been updated. You can now sign in.</span>
            </div>
            <Link href="/login" className="block w-full text-center py-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-sm font-medium">
              Go to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-400">{error}</div>}
            <div>
              <label className="text-xs text-[#A1A1AA]">New Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" placeholder="••••••••" />
            </div>
            <div>
              <label className="text-xs text-[#A1A1AA]">Confirm Password</label>
              <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" placeholder="••••••••" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-sm font-medium inline-flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" /> Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
