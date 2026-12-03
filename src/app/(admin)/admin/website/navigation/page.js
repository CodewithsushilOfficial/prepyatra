'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminNavigationPage() {
  return (
    <AdminModulePage
      title="Navigation Management"
      description="Configure public navigation items via site settings."
      moduleName="settings"
      columns={[
        { key: 'key', label: 'Key', render: (r) => <span className="font-semibold">{r.key}</span> },
        { key: 'value', label: 'Config', render: (r) => JSON.stringify(r.value) },
      ]}
      fields={[
        { name: 'key', label: 'Nav Key', required: true, placeholder: 'e.g. nav_main' },
        { name: 'value', label: 'Value', required: true },
      ]}
    />
  );
}
