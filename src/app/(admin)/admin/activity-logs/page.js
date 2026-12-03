'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminActivityLogsPage() {
  return (
    <AdminModulePage
      title="Admin Activity Logs"
      description="Audit trail of administrative actions across the PrepYatra platform."
      moduleName="activity-logs"
      canCreate={false}
      canDelete={false}
      columns={[
        { key: 'action', label: 'Action', render: (r) => <span className="font-semibold text-[#22C55E]">{r.action}</span> },
        { key: 'entityType', label: 'Entity Type' },
        { key: 'admin', label: 'Admin', render: (r) => r.admin?.name || 'System' },
        { key: 'createdAt', label: 'Timestamp', render: (r) => new Date(r.createdAt).toLocaleString() },
      ]}
    />
  );
}
