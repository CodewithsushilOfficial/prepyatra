'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminRevisionsPage() {
  return (
    <AdminModulePage
      title="Content Revisions"
      description="View version history for sheets, questions, and published content."
      moduleName="revisions"
      canCreate={false}
      canDelete={false}
      columns={[
        { key: 'entityType', label: 'Entity Type', render: (r) => <span className="font-semibold">{r.entityType}</span> },
        { key: 'entityId', label: 'Entity ID' },
        { key: 'version', label: 'Version' },
        { key: 'createdAt', label: 'Timestamp', render: (r) => new Date(r.createdAt).toLocaleString() },
      ]}
    />
  );
}
