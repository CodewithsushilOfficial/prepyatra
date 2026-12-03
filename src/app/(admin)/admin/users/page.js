'use client';

import { useEffect, useState } from 'react';
import { Eye, Trash2, ShieldCheck, X, ExternalLink } from 'lucide-react';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUserRole, setCurrentUserRole] = useState('ADMIN');
  const [protectedEmail, setProtectedEmail] = useState('codewithsushil7236@gmail.com');
  const [selectedUser, setSelectedUser] = useState(null);
  const { addToast } = useToast();

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      const json = await res.json();
      setUsers(json.users || []);
      if (json.currentUserRole) setCurrentUserRole(json.currentUserRole);
      if (json.protectedEmail) setProtectedEmail(json.protectedEmail);
    } catch {
      addToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function updateUser(userId, payload) {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, ...payload }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      addToast(json.error || 'Failed to update user', 'error');
      return;
    }
    addToast('User updated', 'success');
    loadUsers();
  }

  async function deleteUser(user) {
    if (!confirm(`Are you sure you want to permanently delete ${user.name} (${user.email})?`)) {
      return;
    }
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(user.id)}`, {
      method: 'DELETE',
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      addToast(json.error || 'Failed to delete user', 'error');
      return;
    }
    addToast('User deleted', 'success');
    if (selectedUser?.id === user.id) setSelectedUser(null);
    loadUsers();
  }

  const isSuperAdmin = currentUserRole === 'SUPER_ADMIN';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-(--ink)">
          User Management
        </h1>
        <p className="text-sm text-(--mute) mt-1">
          View registered users, inspect profiles, manage roles, and control account status.
        </p>
      </div>

      <div className="rounded-xl border border-(--line) bg-(--panel) overflow-x-auto">
        {loading ? (
          <div className="p-6 text-sm text-(--mute)">Loading users...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-(--line) text-xs uppercase text-(--mute)">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--line)">
              {users.map((u) => {
                const isProtected = u.email?.toLowerCase() === protectedEmail.toLowerCase();
                return (
                  <tr key={u.id} className="hover:bg-(--bg-secondary)/30">
                    <td className="px-4 py-3 font-medium text-(--ink)">
                      <div className="flex items-center gap-2">
                        <span>{u.name}</span>
                        {isProtected && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-(--pri)/15 px-2 py-0.5 text-[10px] font-bold text-(--pri-t)">
                            <ShieldCheck className="h-3 w-3" />
                            Permanent
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-(--mute)">{u.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        disabled={isProtected}
                        onChange={(e) => updateUser(u.id, { role: e.target.value })}
                        className="rounded border border-(--line) bg-(--bg) px-2 py-1 text-xs disabled:opacity-60"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.status}
                        disabled={isProtected}
                        onChange={(e) => updateUser(u.id, { status: e.target.value })}
                        className="rounded border border-(--line) bg-(--bg) px-2 py-1 text-xs disabled:opacity-60"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                        <option value="INACTIVE">INACTIVE</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-(--mute)">
                      {u._count?.questionProgress || 0} solved/attempted
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(u)}
                          title="View Profile"
                          className="inline-flex items-center gap-1 rounded-lg border border-(--line) px-2.5 py-1.5 text-xs font-medium text-(--ink) hover:border-(--pri) transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        {isSuperAdmin && !isProtected && (
                          <button
                            type="button"
                            onClick={() => deleteUser(u)}
                            title="Delete User"
                            className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-(--line) bg-(--panel) p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-(--line) pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-(--ink)">{selectedUser.name}</h2>
                <p className="text-xs text-(--mute)">{selectedUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-1.5 rounded-lg text-(--mute) hover:text-(--ink)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <Detail label="Role" value={selectedUser.role} />
              <Detail label="Status" value={selectedUser.status} />
              <Detail label="College" value={selectedUser.studentProfile?.college || '—'} />
              <Detail label="Branch" value={selectedUser.studentProfile?.branch || '—'} />
              <Detail
                label="Graduation Year"
                value={selectedUser.studentProfile?.graduationYear || '—'}
              />
              <Detail label="Target Role" value={selectedUser.studentProfile?.targetRole || '—'} />
              <Detail label="Progress Records" value={selectedUser._count?.questionProgress || 0} />
              <Detail label="Bookmarks" value={selectedUser._count?.bookmarks || 0} />
              <Detail label="Timezone" value={selectedUser.timezone || 'Asia/Kolkata'} />
              <Detail
                label="Joined"
                value={new Date(selectedUser.createdAt).toLocaleDateString()}
              />
            </div>

            {selectedUser.studentProfile?.bio && (
              <div className="text-xs">
                <p className="font-semibold text-(--mute) mb-1">Bio</p>
                <p className="text-(--ink) rounded-lg border border-(--line) bg-(--bg) p-2.5">
                  {selectedUser.studentProfile.bio}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              {selectedUser.studentProfile?.githubUrl && (
                <a
                  href={selectedUser.studentProfile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-(--line) px-3 py-1.5 text-xs text-(--ink) hover:border-(--pri)"
                >
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {selectedUser.studentProfile?.linkedinUrl && (
                <a
                  href={selectedUser.studentProfile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-(--line) px-3 py-1.5 text-xs text-(--ink) hover:border-(--pri)"
                >
                  LinkedIn <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {selectedUser.studentProfile?.leetcodeUrl && (
                <a
                  href={selectedUser.studentProfile.leetcodeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-(--line) px-3 py-1.5 text-xs text-(--ink) hover:border-(--pri)"
                >
                  LeetCode <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-lg border border-(--line) bg-(--bg) px-3 py-2">
      <p className="text-[10px] uppercase tracking-wider text-(--mute)">{label}</p>
      <p className="font-semibold text-(--ink) mt-0.5 truncate">{value}</p>
    </div>
  );
}
