'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminSettingsPage() {
  return (
    <AdminModulePage
      title="System Settings"
      description="Manage global PrepYatra configuration keys."
      moduleName="settings"
      columns={[
        { key: 'key', label: 'Setting Key', render: (r) => <span className="font-semibold text-[#22C55E]">{r.key}</span> },
        { key: 'value', label: 'Value', render: (r) => JSON.stringify(r.value) },
      ]}
      fields={[
        { name: 'key', label: 'Key', required: true, placeholder: 'e.g. site_name' },
        { name: 'value', label: 'Value', required: true },
      ]}
    />
  );
}
