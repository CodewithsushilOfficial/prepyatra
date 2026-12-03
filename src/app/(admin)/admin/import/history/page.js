'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function ImportHistoryPage() {
  return (
    <AdminModulePage
      title="Import History"
      description="Track all bulk CSV import jobs, row counts, and statuses."
      moduleName="import-history"
      canCreate={false}
      canDelete={false}
      columns={[
        { key: 'fileName', label: 'File Name', render: (r) => <span className="font-semibold">{r.fileName}</span> },
        { key: 'status', label: 'Status' },
        { key: 'totalRows', label: 'Total Rows' },
        { key: 'importedRows', label: 'Imported' },
        { key: 'failedRows', label: 'Failed' },
        { key: 'createdAt', label: 'Date', render: (r) => new Date(r.createdAt).toLocaleString() },
      ]}
    />
  );
}
